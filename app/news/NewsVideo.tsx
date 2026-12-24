"use client";
import {useRef,useState} from "react";
import {Play} from "lucide-react";
import styles from "./news.module.css";

let activeVideo: HTMLVideoElement | null = null;

export default function NewsVideo({src,poster,alt,title}:{src:string;poster:string;alt:string;title:string}){
  const ref=useRef<HTMLVideoElement>(null);
  const [started,setStarted]=useState(false);
  function claim(video:HTMLVideoElement){
    if(activeVideo && activeVideo!==video) activeVideo.pause();
    activeVideo=video;
  }
  function start(){
    const video=ref.current;
    if(!video)return;
    claim(video);
    setStarted(true);
    void video.play().catch(()=>setStarted(false));
  }
  return <div>
    <div className={styles.mediaFrame}>
      {!started&&<img className={styles.collagePoster} src={poster} alt={alt} loading="lazy" decoding="async"/>}
      <video ref={ref} className={styles.inlineVideo} hidden={!started} controls playsInline preload="none" poster={poster} aria-label={title} onPlay={e=>claim(e.currentTarget)} onEnded={()=>setStarted(false)}>
        <source src={src} type="video/mp4"/>
      </video>
    </div>
    <button type="button" className={styles.playNews} onClick={start} hidden={started}><Play size={16} aria-hidden="true"/> Play video</button>
  </div>;
}
