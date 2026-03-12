<!DOCTYPE html>
<html>
<head>
<title>Rendez-vous</title>
<link rel="stylesheet" href="css/style.css">
</head>

<body>

<div class="container">

<div class="steps">

<div class="step active">
<div class="circle">1</div>
<div class="step-title">Sélection du créneau</div>
</div>

<div class="step">
<div class="circle">2</div>
<div class="step-title">Motif</div>
</div>

<div class="step">
<div class="circle">3</div>
<div class="step-title">Informations patient</div>
</div>

<div class="step">
<div class="circle">4</div>
<div class="step-title">Confirmation</div>
</div>

</div>

<div class="form-box">

<form id="rdvForm" action="save_rdv.php" method="POST">

<div id="step1">

<h3>Choisir date et heure</h3>

<input type="date" name="date" id="date">

<select name="heure" id="heure">
<option value="">Choisir heure</option>
<option>09:00</option>
<option>10:00</option>
<option>11:00</option>
<option>14:00</option>
<option>15:00</option>
<option>16:00</option>
</select>

<div class="error" id="error1"></div>

</div>

<div id="step2" style="display:none">

<h3>Motif de la consultation</h3>

<textarea name="motif" id="motif"
placeholder="Décrivez brièvement la raison"></textarea>

<div class="error" id="error2"></div>

</div>

<div id="step3" style="display:none">

<h3>Informations patient</h3>

<input type="text" name="nom" placeholder="Nom complet" id="nom">

<input type="email" name="email" placeholder="Email" id="email">

<div class="error" id="error3"></div>

</div>

<div id="step4" style="display:none">

<h3>Confirmation</h3>

<p>Vérifiez vos informations puis confirmez.</p>

<button type="submit">Confirmer</button>

</div>

<div class="buttons">

<button type="button" onclick="prevStep()">Retour</button>

<button type="button" onclick="nextStep()">Suivant</button>

</div>

</form>

</div>

</div>

<script src="rdv.js"></script>

</body>
</html>