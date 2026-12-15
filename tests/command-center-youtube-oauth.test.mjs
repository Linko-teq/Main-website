import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {PGlite} from '@electric-sql/pglite';
async function load(name){
 const source=readFileSync(new URL('../lib/news/'+name+'.ts',import.meta.url),'utf8').replace("import 'server-only';",'');
 const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
}
test('state expiry, mismatch and PKCE S256',async()=>{
 const m=await load('youtube-oauth-state');
 const a=m.createOAuthChallenge(1000),b=m.createOAuthChallenge(1000);
 assert.notEqual(a.state,b.state);
 assert.equal(m.validOAuthState(a.state,a.stateHash,a.expiresAt,1000),true);
 assert.equal(m.validOAuthState(b.state,a.stateHash,a.expiresAt,1000),false);
 assert.equal(m.validOAuthState(a.state,a.stateHash,a.expiresAt,a.expiresAt),false);
 const url=new URL(m.youtubeAuthorizationUrl('test','https://www.linkoteq.com/callback',a.state,a.challenge));
 assert.equal(url.searchParams.get('code_challenge_method'),'S256');
 assert.equal(url.searchParams.get('state'),a.state);
 assert.throws(()=>m.youtubeAuthorizationUrl('test','http://example.com',a.state,a.challenge));
});
test('authenticated encryption rejects wrong context and modified tag',async()=>{
 const m=await load('youtube-oauth-crypto');
 const previous=process.env.YOUTUBE_OAUTH_ENCRYPTION_KEY;
 try{
 process.env.YOUTUBE_OAUTH_ENCRYPTION_KEY='ab'.repeat(32);
 const sealed=m.sealOAuth('synthetic-token','channel:a');
 assert.equal(m.openOAuth(sealed,'channel:a'),'synthetic-token');
 assert.throws(()=>m.openOAuth(sealed,'channel:b'));
 const parts=sealed.split('.');parts[2]=Buffer.alloc(16).toString('base64url');
 assert.throws(()=>m.openOAuth(parts.join('.'),'channel:a'));
 }finally{if(previous===undefined)delete process.env.YOUTUBE_OAUTH_ENCRYPTION_KEY;else process.env.YOUTUBE_OAUTH_ENCRYPTION_KEY=previous;}
});
test('database consumes valid state once, rejects wrong browser and expired state',async()=>{
 const db=new PGlite();
 try{
 await db.exec('create role anon; create role authenticated; create role service_role;');
 await db.exec(readFileSync(new URL('../supabase/migrations/20261215192000_youtube_oauth_private.sql',import.meta.url),'utf8'));
 const state='a'.repeat(64),browser='b'.repeat(64),owner='11111111-1111-4111-8111-111111111111';
 await db.query("insert into youtube_oauth_attempts(state_hash,owner_id,browser_hash,verifier_ciphertext,expires_at) values ($1,$2,$3,'test',now()+interval '5 minutes')",[state,owner,browser]);
 const consume=(b)=>db.query('select * from consume_youtube_oauth_attempt($1,$2)',[state,b]);
 assert.equal((await consume('c'.repeat(64))).rows.length,0);
 assert.equal((await consume(browser)).rows.length,1);
 assert.equal((await consume(browser)).rows.length,0);
 await db.query("insert into youtube_oauth_attempts(state_hash,owner_id,browser_hash,verifier_ciphertext,expires_at) values ($1,$2,$3,'test',now()-interval '1 minute')",[state,owner,browser]);
 assert.equal((await consume(browser)).rows.length,0);
 }finally{await db.close();}
});
