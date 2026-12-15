/* Royal Chess approved mentor art pack: three portraits and six distinct expressions per mentor. */
(()=>{'use strict';
const base='./assets/mentors/approved-pack/';
const people={
 arman:{
  portrait:'arman/portrait.png',
  moods:{
   calm:'arman/portrait.png',
   smiling:'arman/expressions/friendly_smile.png',
   focused:'arman/expressions/deep_focus.png',
   thinking:'arman/expressions/doubt_sadness.png',
   surprised:'arman/expressions/surprise.png',
   reflective:'arman/expressions/concern.png',
   victory:'arman/expressions/victory_joy.png'
  }
 },
 azar:{
  portrait:'azar/portrait.png',
  moods:{
   calm:'azar/portrait.png',
   smiling:'azar/expressions/confidence.png',
   focused:'azar/expressions/focus_determination.png',
   thinking:'azar/expressions/disappointment.png',
   surprised:'azar/expressions/playful_challenge.png',
   reflective:'azar/expressions/controlled_anger.png',
   victory:'azar/expressions/champion_joy.png'
  }
 },
 radman:{
  portrait:'radman/portrait.png',
  moods:{
   calm:'radman/portrait.png',
   smiling:'radman/expressions/calm_smile.png',
   focused:'radman/expressions/serious_warning.png',
   thinking:'radman/expressions/thoughtful.png',
   surprised:'radman/expressions/student_pride.png',
   reflective:'radman/expressions/empathy.png',
   victory:'radman/expressions/encouragement.png'
  }
 }
};
window.royalMentorFace=(person,mood='calm',className='mentor-face',label='')=>{
 const mentor=people[person]||people.arman;
 const path=mentor.moods[mood]||mentor.portrait;
 const safeClass=String(className).replace(/[^a-zA-Z0-9 _-]/g,'');
 const safeLabel=String(label||person||'استاد').replace(/[&<>"]/g,'');
 return '<span class="'+safeClass+'" role="img" aria-label="'+safeLabel+'" style="background-image:url('+base+path+');background-size:cover;background-position:center;background-repeat:no-repeat"></span>';
};
})();