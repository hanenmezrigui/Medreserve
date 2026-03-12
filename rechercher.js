let selectedDay=null
let selectedTime=null


function openCalendar(){

document.getElementById("calendarBox").style.display="flex"

generateCalendar()

}

function closeCalendar(){

document.getElementById("calendarBox").style.display="none"

}



function generateCalendar(){

let cal=document.getElementById("calendar")

cal.innerHTML=""

let unavailable=[10,18]
let off=[5,6]

for(let i=1;i<=30;i++){

let div=document.createElement("div")

div.classList.add("day")

div.innerText=i

if(off.includes(i)){

div.classList.add("off")

}

else if(unavailable.includes(i)){

div.classList.add("unavailable")

}

else{

div.classList.add("available")

div.onclick=function(){
selectDay(this,i)
}

}

cal.appendChild(div)

}

}



function selectDay(el,day){

document.querySelectorAll(".day").forEach(d=>d.classList.remove("selected"))

el.classList.add("selected")

selectedDay=day

showTimes()

}



function showTimes(){

let times=document.getElementById("times")

times.innerHTML=""

let hours=["09:00","10:00","11:00","14:00","15:00"]

hours.forEach(h=>{

let t=document.createElement("div")

t.classList.add("time")

t.innerText=h

t.onclick=function(){

document.querySelectorAll(".time").forEach(x=>x.classList.remove("selected"))

t.classList.add("selected")

selectedTime=h

}

times.appendChild(t)

})

}



function nextStep(){

if(!selectedDay || !selectedTime){

document.getElementById("error").innerText="Choisir une date et une heure"

return

}

document.getElementById("step1").style.display="none"
document.getElementById("step2").style.display="block"

document.getElementById("s1").classList.remove("active")
document.getElementById("s2").classList.add("active")

}



function backStep(){

document.getElementById("step2").style.display="none"
document.getElementById("step1").style.display="block"

}



function nextStep2(){

let motif=document.getElementById("motif").value

if(motif==""){

document.getElementById("motifError").innerText="Veuillez écrire le motif"

return

}

document.getElementById("step2").style.display="none"
document.getElementById("step3").style.display="block"

document.getElementById("s2").classList.remove("active")
document.getElementById("s3").classList.add("active")

}



function backStep2(){

document.getElementById("step3").style.display="none"
document.getElementById("step2").style.display="block"

}



function nextStep3(){

document.getElementById("step3").style.display="none"
document.getElementById("step4").style.display="block"

document.getElementById("s3").classList.remove("active")
document.getElementById("s4").classList.add("active")

document.getElementById("recap").innerHTML=

"Date : "+selectedDay+
"<br>Heure : "+selectedTime+
"<br>Motif : "+document.getElementById("motif").value

}



function backStep3(){

document.getElementById("step4").style.display="none"
document.getElementById("step3").style.display="block"

}



function confirmRDV(){

alert("Rendez-vous confirmé")

closeCalendar()

}