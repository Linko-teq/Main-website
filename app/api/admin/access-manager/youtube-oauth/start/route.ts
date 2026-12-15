import {NextResponse} from 'next/server';
import {requireCommandCenterOwner} from '@/lib/command-center/server';
import {newsOwner,newsError} from '@/lib/news/server';
import {createOAuthChallenge,hashState,youtubeAuthorizationUrl} from '@/lib/news/youtube-oauth-state';
import {sealOAuth} from '@/lib/news/youtube-oauth-crypto';
import {randomBytes} from 'node:crypto';
export const runtime='nodejs';
export async function POST(req:Request){
 try{
  const {user}=await requireCommandCenterOwner(req.headers.get('authorization'));
  const {db}=await newsOwner(req);
  const client=process.env.YOUTUBE_CLIENT_ID,redirect=process.env.YOUTUBE_OAUTH_REDIRECT_URI;
  if(!client||!redirect||!process.env.YOUTUBE_CLIENT_SECRET||!process.env.YOUTUBE_CHANNEL_ID)throw Error('publish_oauth_not_configured');
  const callback=new URL(redirect);
  if(callback.origin!=='https://www.linkoteq.com'||callback.pathname!=='/api/admin/access-manager/youtube-oauth/callback'||req.headers.get('origin')!==callback.origin)throw Error('invalid_oauth_origin');
  const attempt=createOAuthChallenge(),browser=randomBytes(32).toString('base64url');
  const url=youtubeAuthorizationUrl(client,redirect,attempt.state,attempt.challenge);
  const {error}=await db.from('youtube_oauth_attempts').insert({state_hash:attempt.stateHash,owner_id:user.id,browser_hash:hashState(browser),verifier_ciphertext:sealOAuth(attempt.verifier,'attempt:'+attempt.stateHash),expires_at:new Date(attempt.expiresAt).toISOString()});
  if(error)throw Error('publish_oauth_storage_unavailable');
  const res=NextResponse.json({url},{headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
  res.cookies.set('__Host-linkoteq-youtube-oauth',browser,{httpOnly:true,secure:true,sameSite:'lax',path:'/',maxAge:600});
  return res;
 }catch(e){return newsError(e);}
}
