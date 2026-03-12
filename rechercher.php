<!DOCTYPE html>
<html>

<head>
<meta charset="UTF-8">
<title>MedReserve</title>
<link rel="stylesheet" href="rechercher.css">
</head>

<body>

<header>
<h2>MedReserve</h2>
<a href="login.html">Déconnexion</a>
</header>

<div class="container">

<h1>Rechercher un médecin</h1>

<div class="search">
<input type="text" placeholder="Spécialité">
<input type="text" placeholder="Ville">
<input type="text" placeholder="Nom du docteur">
<button>Rechercher</button>
</div>

<div class="card">
<h3>Dr Sarah Ben Ahmed</h3>
<p>Cardiologie</p>
<p>Tunis</p>
<button onclick="openCalendar()">Voir disponibilité</button>
</div>

<div class="card">
<h3>Dr Mohamed Trabelsi</h3>
<p>Pédiatrie</p>
<p>Sfax</p>
<button onclick="openCalendar()">Voir disponibilité</button>
</div>

</div>


<div id="calendarBox" class="popup">

<div class="popup-content">

<span class="close" onclick="closeCalendar()">X</span>

<h2>Prendre rendez-vous</h2>

<div class="steps">
<div id="s1" class="step active">Créneau</div>
<div id="s2" class="step">Motif</div>
<div id="s3" class="step">Information</div>
<div id="s4" class="step">Récapitulatif</div>
</div>


<!-- STEP 1 -->

<div id="step1">

<h3>Choisir une date</h3>

<div id="calendar" class="calendar"></div>

<div id="times" class="times"></div>

<p id="error" class="error"></p>

<button onclick="nextStep()">Suivant</button>

</div>


<!-- STEP 2 -->

<div id="step2" style="display:none">

<h3>Motif de la consultation</h3>

<textarea id="motif"></textarea>

<p id="motifError" class="error"></p>

<div class="btns">
<button onclick="backStep()">Retour</button>
<button onclick="nextStep2()">Suivant</button>
</div>

</div>


<!-- STEP 3 -->

<div id="step3" style="display:none">

<h3>Informations patient</h3>

<p>Ces informations seront confirmées lors de votre visite.</p>

<div class="btns">
<button onclick="backStep2()">Retour</button>
<button onclick="nextStep3()">Suivant</button>
</div>

</div>


<!-- STEP 4 -->

<div id="step4" style="display:none">

<h3>Récapitulatif</h3>

<p id="recap"></p>

<div class="btns">
<button onclick="backStep3()">Retour</button>
<button onclick="confirmRDV()">Confirmer</button>
</div>

</div>


</div>
</div>

<script src="rechercher.js"></script>

</body>
</html>