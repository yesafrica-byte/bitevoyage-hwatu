(function(){'use strict';
  const p=new URLSearchParams(location.search), name=location.pathname.split('/').pop();
  const standalone=()=>navigator.standalone===true||['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(mode=>matchMedia('(display-mode: '+mode+')').matches);
  const topLevel=window.top===window;
  const isLaunch=name==='launch.html';
  const post="https://www.bitevoyage.com/2026/11/online-hwatu-matgo-gostop-game-free.html#hwatu-play";
  if(!topLevel||p.get('embed')==='1')return;
  if(!isLaunch){
    if(p.get('direct')==='1'||p.get('setup')==='1')return;
    if(standalone())location.replace('launch.html');
    return;
  }
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
  function openPost(){location.replace(post);}
  function ready(){const msg=document.getElementById('launchStatus');
    if(navigator.onLine===false){msg.textContent='인터넷이 연결되어 있지 않습니다. 연결 후 게시글을 열거나 캐시된 독립 실행판을 이용하세요.';return;}
    msg.textContent='BiteVoyage 화투 게임실을 여는 중입니다. 자동 이동이 되지 않으면 아래 버튼을 누르세요.';
    // Keep a visible manual link for browsers that limit cross-origin app navigation.
    requestAnimationFrame(()=>openPost());
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
