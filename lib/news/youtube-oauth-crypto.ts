import 'server-only';
import {randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
function key(){
 const raw=process.env.YOUTUBE_OAUTH_ENCRYPTION_KEY||'';
 if(!/^[a-fA-F0-9]{64}$/.test(raw))throw Error('publish_oauth_encryption_not_configured');
 return Buffer.from(raw,'hex');
}
export function sealOAuth(value:string,context:string){
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key(),iv);
 cipher.setAAD(Buffer.from(context));
 const data=Buffer.concat([cipher.update(value,'utf8'),cipher.final()]);
 return ['v1',iv.toString('base64url'),cipher.getAuthTag().toString('base64url'),data.toString('base64url')].join('.');
}
export function openOAuth(value:string,context:string){
 const [version,iv,tag,data,...rest]=value.split('.');
 if(version!=='v1'||!iv||!tag||!data||rest.length)throw Error('publish_oauth_ciphertext_invalid');
 const nonce=Buffer.from(iv,'base64url'),authTag=Buffer.from(tag,'base64url');
 if(nonce.length!==12||authTag.length!==16)throw Error('publish_oauth_ciphertext_invalid');
 const decipher=createDecipheriv('aes-256-gcm',key(),nonce);
 decipher.setAAD(Buffer.from(context));decipher.setAuthTag(authTag);
 return Buffer.concat([decipher.update(Buffer.from(data,'base64url')),decipher.final()]).toString('utf8');
}
