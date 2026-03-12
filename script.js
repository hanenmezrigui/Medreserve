document.getElementById("loginForm").addEventListener("submit",function(e){

e.preventDefault()

let formData=new FormData(this)

fetch("login.php",{
method:"POST",
body:formData
})

.then(res=>res.text())

.then(data=>{

if(data.trim()=="patient"){

window.location="rechercher.html"

}

else if(data.trim()=="medecin"){

window.location="doctor.html"

}

else{

document.getElementById("loginError").innerText="Email ou mot de passe incorrect"

}

})

})