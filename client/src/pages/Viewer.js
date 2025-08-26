import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function Viewer(){
  const { name } = useParams();
  const [map, setMap] = useState(null);
  const vidRef = useRef(null);

  useEffect(()=>{
    fetch(`/api/markers/map/${name}`).then(r => r.json()).then(data => setMap(data)).catch(console.error);
  }, [name]);

  useEffect(()=>{
    const onLoaded = () => document.getElementById('loader')?.style && (document.getElementById('loader').style.display='none');
    window.addEventListener('arjs-nft-loaded', onLoaded);
    return ()=>window.removeEventListener('arjs-nft-loaded', onLoaded);
  }, []);

  useEffect(()=>{
    const marker = document.getElementById('marker1');
    const vid = vidRef.current;
    if (!marker || !vid) return;
    const onFound = () => vid.play().catch(e=>console.warn(e));
    const onLost = () => { vid.pause(); vid.currentTime = 0; };
    marker.addEventListener('markerFound', onFound);
    marker.addEventListener('markerLost', onLost);
    return ()=>{
      marker.removeEventListener('markerFound', onFound);
      marker.removeEventListener('markerLost', onLost);
    };
  }, [map]);

  if (!map) return <div style={{padding:20}}>Loading mapping for <b>{name}</b>...</div>;

  return (
    <div style={{width:'100vw', height:'100vh', margin:0, padding:0}}>
      <div id="loader" style={{position:'absolute', inset:0, display:'flex', justifyContent:'center', alignItems:'center', background:'rgba(0,0,0,.7)', color:'#fff', zIndex:999}}>Loading, please wait...</div>

      {/* load A-Frame and AR.js CDN */}
      <script src="https://cdn.jsdelivr.net/gh/aframevr/aframe@1.4.1/dist/aframe-master.min.js"></script>
      <script src="https://raw.githack.com/AR-js-org/AR.js/master/aframe/build/aframe-ar-nft.js"></script>

      <video id="adVideo" ref={vidRef} playsInline webkit-playsinline muted loop crossOrigin="anonymous" style={{display:'none'}}>
        <source src={map.videoUrl} type="video/mp4" />
      </video>

      <a-scene vr-mode-ui="enabled: false" embedded renderer="logarithmicDepthBuffer: true" arjs="trackingMethod: best; sourceType: webcam; debugUIEnabled: false;">
        <a-nft id="marker1" type="nft" url={map.descriptorPath} smooth="true" smoothCount="10" smoothTolerance=".01" smoothThreshold="5" emitevents="true">
          <a-video id="aVideo" src="#adVideo" width="1.2" height="0.8" position="0 0 0" rotation="-90 0 0"></a-video>
        </a-nft>
        <a-entity camera></a-entity>
      </a-scene>
    </div>
  );
}
