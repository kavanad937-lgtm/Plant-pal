/* Optional desktop notifications. The page must be open (no background push). */
(function(){'use strict';
const S=window.PlantStore;
const KEY='plantpal.notification-deliveries.v1';
function enabled(){return typeof Notification!=='undefined'&&window.isSecureContext&&Notification.permission==='granted';}
function dueTasks(){return window.PlantApp.tasks().filter(t=>t.due<=S.today());}
function check(){
  const count=dueTasks().length;
  const badge=document.getElementById('notificationBadge');if(badge){badge.textContent=count?`${count} due`:'All caught up';badge.classList.toggle('today',count>0);}
  if(!enabled()||!count)return;
  const today=S.today();let sent={};try{sent=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){}
  if(sent.day!==today)sent={day:today,keys:[]};
  if(!Array.isArray(sent.keys))sent.keys=[];
  for(const task of dueTasks()){
    const key=`${task.id}|${task.kind}|${task.due}`;
    if(sent.keys.includes(key))continue;
    try{const n=new Notification(`PlantPal: ${task.action} ${task.name}`,{body:`${task.due<today?'Overdue since':'Due'} ${S.niceDate(task.due)}. Open PlantPal to mark it done.`,tag:`plantpal-${task.id}-${task.kind}`,icon:'images/plantpal-icon.svg'});n.onclick=()=>{window.focus();window.location.href='reminders.html';n.close();};sent.keys.push(key);localStorage.setItem(KEY,JSON.stringify(sent));}catch(err){console.warn('Notification blocked:',err);break;}
  }
}
function updateButton(){const btn=document.getElementById('enableNotifications');if(!btn)return;if(typeof Notification==='undefined'||!window.isSecureContext){btn.textContent='Browser notifications unavailable';btn.disabled=true;}else if(Notification.permission==='granted'){btn.textContent='✓ Notifications enabled';btn.disabled=true;}else if(Notification.permission==='denied'){btn.textContent='Notifications blocked in browser';btn.disabled=true;}else{btn.textContent='🔔 Enable Browser Notifications';}}
async function request(){if(typeof Notification==='undefined'||!window.isSecureContext)return;try{const result=await Notification.requestPermission();updateButton();if(result==='granted'){window.PlantApp.toast('Browser notifications enabled');check();}else window.PlantApp.toast('You can still see reminders in the app');}catch(err){window.PlantApp.toast('Unable to enable browser notifications');}}
document.addEventListener('DOMContentLoaded',()=>{const btn=document.getElementById('enableNotifications');if(btn)btn.addEventListener('click',request);updateButton();check();document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});window.addEventListener('focus',check);window.addEventListener('storage',check);window.addEventListener('plantpal:updated',check);setInterval(check,60*1000);});
window.PlantNotifications={check};
})();
