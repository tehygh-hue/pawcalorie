(function(){
  "use strict";
  var LB=2.2046226, OZ=28.349523;
  var CHOCO={white:1.1, milk:64, dark:155, baking:440, cocoa:807};
  function num(el,d){var v=parseFloat(el&&el.value);return isNaN(v)?d:v;}
  function kgOf(g){return g.unit==="lb" ? g.w/LB : g.w;}
  function fmt(n,d){if(!isFinite(n))return "-";return Number(n).toFixed(d===undefined?0:d);}

  function band(kg,species){
    if(species==="cat") return kg<4?"cat":kg<6?"cat":"cat";
    return kg<=9.07?"small":kg<=22.68?"medium":kg<=45.36?"large":"giant";
  }
  function dogAge(y,kg){
    var b={small:[15,24,4],medium:[15,24,5],large:[15,24,6],giant:[12,22,7]}[band(kg,"dog")];
    if(y<=1) return b[0]*y;
    if(y<=2) return b[0]+(b[1]-b[0])*(y-1);
    return b[1]+b[2]*(y-2);
  }
  function catAge(y){
    if(y<=1) return 15*y;
    if(y<=2) return 15+9*(y-1);
    return 24+4*(y-2);
  }

  /* ---- calorie / feeding calculator ---- */
  var calc=document.getElementById("calorieCalc");
  if(calc){
    var species=calc.getAttribute("data-species")||"dog";
    var bmin=parseFloat(calc.getAttribute("data-breed-min"))||null;
    var bmax=parseFloat(calc.getAttribute("data-breed-max"))||null;
    var $=function(id){return document.getElementById(id);};
    var rer=function(kg){return 70*Math.pow(kg,0.75);};

    function run(){
      var w=num($("cc_w"),10), unit=$("cc_unit").value, kg=kgOf({w:w,unit:unit});
      var factor=parseFloat($("cc_act").value);
      var density=num($("cc_density"),380);
      if(kg<=0||!isFinite(kg)) return;
      var r=rer(kg), need=r*factor;
      var g=need/density*100;
      var cups=g/110;
      var waterLo=kg*50, waterHi=kg*60;
      $("cc_out").hidden=false;
      $("cc_kcal").textContent=fmt(need)+" kcal";
      $("cc_sub").textContent="RER "+fmt(r)+" kcal x "+factor+" = maintenance calories";
      $("cc_grams").innerHTML=fmt(g)+" g";
      $("cc_cups").innerHTML="~"+fmt(cups,1)+" cups";
      $("cc_meals").textContent=fmt(g/2)+" g x 2";
      $("cc_treats").textContent=fmt(need*0.1)+" kcal";
      $("cc_water").textContent=fmt(waterLo/1000,2)+"-"+fmt(waterHi/1000,2)+" L";
      var f=$("cc_flag");
      f.className="flag"; f.textContent="";
      if(bmin&&bmax){
        if(kg>bmax*1.02){f.className="flag warn";f.textContent="Above the typical adult range for this breed ("+fmt(bmin,1)+"-"+fmt(bmax,1)+" kg). If the ribs are hard to feel, this is likely excess weight - ask your vet to set a weight-loss target.";}
        else if(kg<bmin*0.98){f.className="flag warn";f.textContent="Below the typical adult range for this breed ("+fmt(bmin,1)+"-"+fmt(bmax,1)+" kg). A young or small individual can be normal; sudden loss is a vet visit.";}
        else {f.className="flag ok";f.textContent="Within the typical adult weight range for this breed ("+fmt(bmin,1)+"-"+fmt(bmax,1)+" kg).";}
      }
      if(species==="cat"&&$("cc_note")){$("cc_note").hidden=false;}
    }
    ["cc_w","cc_unit","cc_act","cc_density"].forEach(function(id){
      var el=$(id); if(el){el.addEventListener("input",run);el.addEventListener("change",run);}
    });
    run();
  }

  /* ---- chocolate toxicity ---- */
  var ch=document.getElementById("chocCalc");
  if(ch){
    var $c=function(id){return document.getElementById(id);};
    function runC(){
      var kg=num($c("ch_w"),10), unit=$c("ch_unit").value;
      if(unit==="lb") kg=kg/LB;
      var type=$c("ch_type").value, mgOz=CHOCO[type];
      var amt=num($c("ch_amt"),0), au=$c("ch_au").value;
      var g=au==="oz"?amt*OZ:amt;
      if(kg<=0) return;
      var mg=g/OZ*mgOz, perKg=mg/kg;
      var txt="";
      var k="low", label="Below the mild-sign threshold", advice="";
      if(perKg>=60){k="bad";label="Seizure risk - emergency";advice="Seizures and dangerous heart rhythms are possible. Go to an emergency vet now and bring the wrapper.";}
      else if(perKg>=40){k="bad";label="Heart effects likely";advice="A racing heart and hyperactivity are expected. Contact a vet immediately; do not wait for symptoms.";}
      else if(perKg>=20){k="warn";label="Mild signs likely";advice="Vomiting, diarrhoea, thirst and restlessness are possible. Call your vet or a pet poison line for advice now.";}
      else {k="ok";label="Below the mild-sign threshold";advice="Most dogs show no more than a stomach ache at this dose. Watch for vomiting or restlessness for 6-12 hours and keep water available.";}
      $c("ch_out").hidden=false;
      $c("ch_mg").textContent=fmt(mg)+" mg";
      $c("ch_perkg").textContent=fmt(perKg,1)+" mg/kg";
      $c("ch_label").textContent=label;
      var fl=$c("ch_flag"); fl.className="flag "+k; fl.textContent=advice;
      /* amount of this same product that would reach 20 mg/kg */
      var g20=(20*kg)/mgOz*OZ;
      $c("ch_20").textContent=fmt(g20)+" g";
      $c("ch_60").textContent=fmt((60*kg)/mgOz*OZ)+" g";
      txt=label;
    }
    ["ch_w","ch_unit","ch_type","ch_amt","ch_au"].forEach(function(id){
      var el=$c(id); if(el){el.addEventListener("input",runC);el.addEventListener("change",runC);}
    });
    runC();
  }

  /* ---- age calculator ---- */
  var ag=document.getElementById("ageCalc");
  if(ag){
    var $a=function(id){return document.getElementById(id);};
    function runA(){
      var y=num($a("ag_y"),3), sp=$a("ag_species").value;
      var kg=num($a("ag_w"),sp==="cat"?4.5:20);
      var unit=$a("ag_unit").value; if(unit==="lb") kg=kg/LB;
      var human=sp==="cat"?catAge(y):dogAge(y,kg);
      var stage;
      if(sp==="cat"){stage = y<1?"Kitten":y<3?"Junior adult":y<7?"Prime adult":y<11?"Mature":"Senior";}
      else {stage = y<1?"Puppy":y<3?"Adolescent/adult":y<7?"Adult":y<10?"Mature":"Senior";}
      $a("ag_out").hidden=false;
      $a("ag_human").textContent=fmt(human,1)+" human years";
      $a("ag_stage").textContent=stage;
      $a("ag_note").textContent= sp==="cat"
        ? "Cat ages use the AAFP-style curve: 15 human years at age 1, 24 at age 2, then about 4 per year."
        : "Dog ages follow the AKC chart based on AVMA guidance: 15 at year 1, 24 at year 2, then +4 (small), +5 (medium), +6 (large) or +7 (giant) per year. Size band here: "+band(kg,"dog")+".";
    }
    ["ag_y","ag_w","ag_unit","ag_species"].forEach(function(id){
      var el=$a(id); if(el){el.addEventListener("input",runA);el.addEventListener("change",runA);}
    });
    runA();
  }

  /* ---- breed search filter ---- */
  document.querySelectorAll("[data-breed-filter]").forEach(function(box){
    var input=box.querySelector("input"), sel=box.querySelector("select");
    /* the toolbar and the breed list are siblings: look in the container that holds both */
    var scope=box.parentElement||box;
    var items=scope.querySelectorAll("[data-name]");
    function apply(){
      var q=(input&&input.value||"").toLowerCase().trim();
      var s=sel&&sel.value||"all";
      var shown=0;
      items.forEach(function(it){
        var name=(it.getAttribute("data-name")||"")+" "+(it.getAttribute("data-aliases")||"");
        var sp=it.getAttribute("data-species");
        var hit=(!q||name.toLowerCase().indexOf(q)>-1)&&(s==="all"||sp===s);
        it.style.display=hit?"":"none";
        if(hit) shown++;
      });
      var cnt=box.querySelector("[data-count]");
      if(cnt) cnt.textContent=shown+(shown===1?" breed":" breeds");
    }
    if(input) input.addEventListener("input",apply);
    if(sel) sel.addEventListener("change",apply);
    apply();
  });
})();
