"use strict";

const header = document.querySelector("#header");
const progress = document.querySelector(".progress");
const nav = document.querySelector("#nav");
const navToggle = document.querySelector(".nav-toggle");
const video = document.querySelector("#hero-video");
const videoToggle = document.querySelector("#video-toggle");
const videoLabel = document.querySelector("#video-label");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

function updateScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = max > 0 ? Math.min(100, Math.max(0, scrollY / max * 100)) + "%" : "0%";
  header.classList.toggle("scrolled", scrollY > 20);
}
window.addEventListener("scroll", updateScroll, {passive:true});
window.addEventListener("resize", updateScroll, {passive:true});
updateScroll();

function closeMenu() {
  nav.classList.remove("open");
  header.classList.remove("menu-open");
  navToggle.setAttribute("aria-expanded","false");
  navToggle.setAttribute("aria-label","Open menu");
}
navToggle.addEventListener("click", () => {
  const opened = nav.classList.toggle("open");
  header.classList.toggle("menu-open",opened);
  navToggle.setAttribute("aria-expanded",String(opened));
  navToggle.setAttribute("aria-label",opened ? "Close menu" : "Open menu");
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click",closeMenu));
document.addEventListener("keydown",e => {if(e.key==="Escape")closeMenu();});
window.addEventListener("resize",() => {if(innerWidth>960)closeMenu();});

let userPaused = reduceMotion.matches;
function syncVideo() {
  const paused = video.paused;
  videoToggle.classList.toggle("is-paused",paused);
  videoLabel.textContent = paused ? "Play video" : "Pause video";
  videoToggle.setAttribute("aria-label",paused ? "Play background video" : "Pause background video");
}
video.addEventListener("play",syncVideo);
video.addEventListener("pause",syncVideo);
video.addEventListener("error",() => {videoToggle.hidden=true;video.hidden=true;});
if(userPaused){video.autoplay=false;video.pause();}
syncVideo();
videoToggle.addEventListener("click", async () => {
  if(!video.paused){userPaused=true;video.pause();}
  else{userPaused=false;try{await video.play();}catch{userPaused=true;}}
  syncVideo();
});
reduceMotion.addEventListener("change",event => {
  if(event.matches){userPaused=true;video.pause();}
});

if("IntersectionObserver" in window){
  if(!reduceMotion.matches){
    document.documentElement.classList.add("js");
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },{threshold:.055});
    document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));
  }
  const videoObserver = new IntersectionObserver(([entry]) => {
    if(!entry.isIntersecting){video.pause();}
    else if(!userPaused && !reduceMotion.matches){video.play().catch(()=>{});}
  },{threshold:.08});
  videoObserver.observe(document.querySelector(".hero"));
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        nav.querySelectorAll("a").forEach(a => a.removeAttribute("aria-current"));
        const link=nav.querySelector('a[href="#'+entry.target.id+'"]');
        if(link)link.setAttribute("aria-current","location");
      }
    });
  },{rootMargin:"-20% 0px -55% 0px",threshold:0});
  ["company","solutions","technical","contact"].forEach(id=>navObserver.observe(document.getElementById(id)));
}

const content = {
  manufacturing:{category:"Proposed solution area",title:"Manufacturing",image:"assets/welding.jpg",body:"Explore how the future UNIMAC website can present manufacturing technologies, production methods and industrial engineering. Detailed services and project references will be added after the company confirms its content."},
  automation:{category:"Proposed solution area",title:"Industrial automation",image:"assets/automation.jpg",body:"The automation section is designed to introduce intelligent industrial processes, automated equipment and system integration. Specific technologies, products and implementation details will be supplied and approved by UNIMAC."},
  control:{category:"Proposed solution area",title:"Control systems",image:"assets/control.jpg",body:"This section can explain monitoring, industrial control and coordinated process operation. The final scope, product details and technical documentation will be based on the approved company information."},
  "article-control":{category:"Technical Bytes · Sample article",title:"Connecting the factory floor",image:"assets/engineer.jpg",body:"Industrial control connects information from equipment and processes with the people responsible for operation. A future technical article could explain how visibility, coordination and consistent information support better decisions."},
  "article-manufacturing":{category:"Technical Bytes · Sample article",title:"Designing for production efficiency",image:"assets/manufacturing.jpg",body:"Production efficiency starts with understanding the process. A future article could introduce ways to identify constraints, reduce unnecessary movement and align equipment with production requirements."},
  "article-automation":{category:"Technical Bytes · Sample article",title:"Where automation makes a difference",image:"assets/automation.jpg",body:"Automation can support repeatable industrial tasks and coordinated workflows. A future article could explore how engineers evaluate where automation is useful, beginning with a clearly defined operational need."}
};
const dialog=document.querySelector("#detail-dialog");
const detailTitle=document.querySelector("#detail-title");
const detailImage=document.querySelector("#detail-image");
const detailCategory=document.querySelector("#detail-category");
const detailBody=document.querySelector("#detail-body");
const dialogContact=document.querySelector("#dialog-contact");
let previousButton=null;
document.querySelectorAll("[data-topic]").forEach(button=>{
  button.addEventListener("click",()=>{
    const item=content[button.dataset.topic];
    if(!item)return;
    previousButton=button;
    detailTitle.textContent=item.title;
    detailImage.src=item.image;
    detailCategory.textContent=item.category;
    detailBody.textContent=item.body;
    dialogContact.hidden=button.dataset.topic.startsWith("article");
    dialog.showModal();
  });
});
dialog.querySelector(".dialog-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
dialogContact.addEventListener("click",()=>dialog.close());
dialog.addEventListener("close",()=>previousButton?.focus({preventScroll:true}));

const form=document.querySelector("#contact-form");
const result=document.querySelector("#form-result");
const message=document.querySelector("#prepared-message");
const status=document.querySelector("#form-status");
const copyButton=document.querySelector("#copy-message");
form.addEventListener("submit",ev=>{
  ev.preventDefault();
  const fields=new FormData(form);
  message.value=["UNIMAC project enquiry","Name: "+fields.get("name"),"Email: "+fields.get("email"),"Area: "+fields.get("area"),"",String(fields.get("message"))].join("\n");
  result.hidden=false;
  status.textContent="Enquiry prepared locally. No message has been sent.";
  message.focus();
});
copyButton.addEventListener("click",async()=>{
  try{
    await navigator.clipboard.writeText(message.value);
    status.textContent="Prepared enquiry copied.";
  }catch{
    message.select();
    status.textContent="Select and copy the prepared enquiry manually.";
  }
});
