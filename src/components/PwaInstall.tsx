"use client";
import {useEffect,useState} from "react";
import {Download,Share} from "lucide-react";
export default function PwaInstall(){
 const [installEvent,setInstallEvent]=useState<any>(null);const [ios,setIos]=useState(false);const [installed,setInstalled]=useState(false);
 useEffect(()=>{const ua=navigator.userAgent;setIos(/iphone|ipad|ipod/i.test(ua)&&!(window as any).MSStream);const onPrompt=(event:Event)=>{event.preventDefault();setInstallEvent(event);};const onInstalled=()=>{setInstalled(true);setInstallEvent(null);};window.addEventListener("beforeinstallprompt",onPrompt);window.addEventListener("appinstalled",onInstalled);return()=>{window.removeEventListener("beforeinstallprompt",onPrompt);window.removeEventListener("appinstalled",onInstalled);};},[]);
 async function install(){if(installEvent){await installEvent.prompt();setInstallEvent(null);return;}if(ios){alert("Pour installer Myteck Football : touchez Partager dans Safari, puis « Sur l’écran d’accueil » et validez avec Ajouter.");return;}alert("Ouvrez le menu de votre navigateur puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».");}
 return <button className="pwa-install-button" onClick={()=>void install()} aria-label="Installer Myteck Football" title="Installer sur cet appareil">{installed?"Installée":<><Download size={15}/><span>Installer</span></>}</button>;
}
