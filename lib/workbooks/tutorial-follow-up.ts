export function followUp(d:any){
 if(!d?.approved_at)return null;
 if(d.status==='submitted'&&d.external_post_id){
  if(d.platform==='youtube')return 'youtube';
  if(['facebook','instagram','linkedin'].includes(d.platform))return 'receipt';
 }
 if(d.platform==='instagram'&&d.status==='processing'&&!d.external_post_id&&
    d.provider_state?.phase==='waiting-media'&&d.provider_state.provider==='direct'&&
    d.provider_state.container_id)return 'resume';
 return null;
}
