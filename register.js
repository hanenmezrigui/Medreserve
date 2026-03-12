document.getElementById("registerForm").addEventListener("submit",function(e){

e.preventDefault()

let email=document.getElementById("email").value
let password=document.getElementById("password").value
let confirm=document.getElementById("confirmPassword").value
let phone=document.getElementById("telephone").value

let emailError=document.getElementById("emailError")
let passwordError=document.getElementById("passwordError")
let confirmError=document.getElementById("confirmError")
let phoneError=document.getElementById("phoneError")
let success=document.getElementById("success")

emailError.innerText=""
passwordError.innerText=""
confirmError.innerText=""
phoneError.innerText=""
success.innerText=""

let emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/
let passwordPattern=/^(?=.*[A-Z])(?=.*[0-9]).{8,}$/
let phonePattern=/^[0-9]{8}$/

let valid=true

if(!emailPattern.test(email)){
emailError.innerText="Email invalide"
valid=false
}

if(!passwordPattern.test(password)){
passwordError.innerText="Mot de passe: 8 caractères, 1 majuscule et 1 chiffre"
valid=false
}

if(password!==confirm){
confirmError.innerText="Les mots de passe ne correspondent pas"
valid=false
}

if(!phonePattern.test(phone)){
phoneError.innerText="Numéro tunisien invalide"
valid=false
}

if(valid){

let formData=new FormData(this)

fetch("register.php",{
method:"POST",
body:formData
})

.then(res=>res.text())

.then(data=>{

if(data.trim()=="success"){

success.innerText="Compte créé avec succès"

setTimeout(function(){
window.location="rechercher.html"
},1500)

}

})

}

})