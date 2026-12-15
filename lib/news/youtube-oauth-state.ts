import 'server-only';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';

export const oauthLifetimeMs=10*60*1000;
export function createOAuthChallenge(now=Date.now()){
 const state=randomBytes(32).toString('base64url');
 const verifier=randomBytes(32).toString('base64url');
 return {state,stateHash:hashState(state),verifier,challenge:createHash('sha256').update(verifier).digest('base64url'),expiresAt:now+oauthLifetimeMs};
}
export function hashState(state:string){
 return createHash('sha256').update(state).digest('hex');
}
export function validOAuthState(state:string,storedHash:string,expiresAt:number,now=Date.now()){
 if(!/^[A-Za-z0-9_-]{43}$/.test(state)||! /^[a-f0-9]{64}$/.test(storedHash)||!Number.isFinite(expiresAt)||expiresAt<=now||expiresAt>now+oauthLifetimeMs)return false;
 return timingSafeEqual(Buffer.from(hashState(state),'hex'),Buffer.from(storedHash,'hex'));
}
// The caller MUST bind the record to the authenticated owner and browser,
// and atomically consume it in durable storage before exchanging a code.
// This helper alone is not a callback or replay-prevention mechanism.
export function youtubeAuthorizationUrl(clientId:string,redirectUri:string,state:string,challenge:string){
 const redirect=new URL(redirectUri);
 if(redirect.protocol!=='https:'||redirect.username||redirect.password||redirect.search||redirect.hash)throw Error('invalid_oauth_redirect');
 const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
 url.search=new URLSearchParams({client_id:clientId,redirect_uri:redirect.href,response_type:'code',scope:'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly',access_type:'offline',prompt:'consent',state,code_challenge:challenge,code_challenge_method:'S256'}).toString();
 return url.href;
}
