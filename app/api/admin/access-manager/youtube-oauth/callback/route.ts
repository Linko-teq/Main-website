import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
import {hashState} from '@/lib/news/youtube-oauth-state';
import {openOAuth,sealOAuth} from '@/lib/news/youtube-oauth-crypto';
export const runtime='nodejs';
function finish(ok:boolean){
 const r=NextResponse.json({connected:ok},{status:ok?200:400,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'"}});
 r.cookies.set('__Host-linkoteq-youtube-oauth','',{httpOnly:true,secure:true,sameSite:'lax',path:'/',maxAge:0});
 return r;
}
export async function GET(req:NextRequest){
 try{
  const state=req.nextUrl.searchParams.get('state')||'',browser=req.cookies.get('__Host-linkoteq-youtube-oauth')?.value||'';
  if(!/^[A-Za-z0-9_-]{43}$/.test(state)||! /^[A-Za-z0-9_-]{43}$/.test(browser)||req.nextUrl.searchParams.getAll('state').length!==1)return finish(false);
  const root=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY,client=process.env.YOUTUBE_CLIENT_ID,secret=process.env.YOUTUBE_CLIENT_SECRET,redirect=process.env.YOUTUBE_OAUTH_REDIRECT_URI,channel=process.env.YOUTUBE_CHANNEL_ID;
  if(!root||!key||!client||!secret||!redirect||!channel||redirect!=='https://www.linkoteq.com/api/admin/access-manager/youtube-oauth/callback')return finish(false);
  const db=createClient(root,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const stateHash=hashState(state);
  const {data,error}=await db.rpc('consume_youtube_oauth_attempt',{p_state_hash:stateHash,p_browser_hash:hashState(browser)});
  if(error||!Array.isArray(data)||data.length!==1)return finish(false);
  const code=req.nextUrl.searchParams.get('code');
  if(!code||code.length>4096||req.nextUrl.searchParams.getAll('code').length!==1||req.nextUrl.searchParams.has('error'))return finish(false);
  const owner=await db.auth.admin.getUserById(data[0].owner_id);
  if(owner.error||owner.data.user?.email?.toLowerCase()!=='dehghani.pmp@gmail.com'||!owner.data.user.email_confirmed_at||owner.data.user.app_metadata?.role==='inactive_employee'||owner.data.user.app_metadata?.user_type==='inactive_employee')return finish(false);
  const verifier=openOAuth(data[0].verifier_ciphertext,'attempt:'+stateHash);
  const token=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'authorization_code',code,client_id:client,client_secret:secret,redirect_uri:redirect,code_verifier:verifier}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
  const payload=await token.json();
  if(!token.ok||typeof payload.access_token!=='string'||typeof payload.refresh_token!=='string'||!payload.refresh_token||typeof payload.scope!=='string'||!payload.scope.split(/\s+/).includes('https://www.googleapis.com/auth/youtube.upload'))return finish(false);
  const identity=await fetch('https://www.googleapis.com/youtube/v3/channels?part=id&mine=true',{headers:{Authorization:'Bearer '+payload.access_token},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
  const result=await identity.json();
  if(!identity.ok||!Array.isArray(result.items)||result.items.length!==1||result.items[0].id!==channel)return finish(false);
  const saved=await db.from('youtube_oauth_credentials').upsert({slot:'youtube',refresh_ciphertext:sealOAuth(payload.refresh_token,'youtube:'+channel),channel_id:channel,updated_at:new Date().toISOString()});
  return finish(!saved.error);
 }catch{return finish(false);}
}
