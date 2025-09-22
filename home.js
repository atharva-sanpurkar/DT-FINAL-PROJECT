// home.js - registration + psychometric test
(function(){
  const $ = (id)=>document.getElementById(id);
  const toast = (msg)=>{ const t=$('toast'); t.textContent=msg; t.style.display='block'; setTimeout(()=>t.style.display='none',2000); };

  const nameEl=$('regName');
  const emailEl=$('regEmail');
  const pwdEl=$('regPassword');
  const branchEl=$('regBranch');
  const yearEl=$('regYear');
  const startBtn=$('startTestBtn');

  const testSec=$('testSection');
  const qText=$('questionText');
  const progressText=$('testProgressText');
  const progressBar=$('testProgressBar');

  let questions=[]; let idx=0; let score=0; let newUser=null;

  function buildQuestions(){
    // Comprehensive psychometric test with maths and reasoning questions
    questions = [
      // Math Questions
      { text: 'What is 25% of 160?', options: ['A) 30', 'B) 40', 'C) 45', 'D) 50'], key: 'B' },
      { text: 'If 3x + 5 = 20, what is x?', options: ['A) 4', 'B) 5', 'C) 6', 'D) 7'], key: 'B' },
      { text: 'What is the next number: 3, 9, 27, 81, ?', options: ['A) 162', 'B) 243', 'C) 324', 'D) 405'], key: 'B' },
      { text: 'A rectangle has length 12 and width 8. What is its area?', options: ['A) 20', 'B) 40', 'C) 96', 'D) 120'], key: 'C' },
      { text: 'If a train travels 240 km in 3 hours, what is its speed?', options: ['A) 60 km/h', 'B) 70 km/h', 'C) 80 km/h', 'D) 90 km/h'], key: 'C' },
      
      // Reasoning Questions
      { text: 'All programmers are logical. Some logical people are creative. Therefore:', options: ['A) All programmers are creative', 'B) Some programmers may be creative', 'C) No programmers are creative', 'D) All creative people are programmers'], key: 'B' },
      { text: 'Which word does not belong: Algorithm, Function, Variable, Bicycle', options: ['A) Algorithm', 'B) Function', 'C) Variable', 'D) Bicycle'], key: 'D' },
      { text: 'If all roses are flowers and some flowers are red, then:', options: ['A) All roses are red', 'B) Some roses are red', 'C) Some roses may be red', 'D) No roses are red'], key: 'C' },
      { text: 'Complete the pattern: A1, B4, C9, D16, ?', options: ['A) E20', 'B) E25', 'C) F25', 'D) F36'], key: 'B' },
      { text: 'In a coding system, CAT = 312. What does DOG equal?', options: ['A) 415', 'B) 426', 'C) 437', 'D) 448'], key: 'A' }
    ];
  }

  function showQuestion(){
    const q=questions[idx];
    qText.textContent=q.text;
    progressText.textContent=`Question ${idx+1} / ${questions.length}`;
    const pct=Math.round(((idx)/questions.length)*100);
    progressBar.style.width=pct+'%';
    
    // Update option buttons with actual options
    const optionBtns = document.querySelectorAll('[data-opt]');
    q.options.forEach((option, i) => {
      if (optionBtns[i]) {
        optionBtns[i].textContent = option;
      }
    });
  }

  function handleAnswer(opt){
    if (opt===questions[idx].key) score+=30; // 30 pts per correct (max 300)
    idx++;
    if (idx<questions.length){ showQuestion(); }
    else finishTest();
  }

  function finishTest(){
    progressBar.style.width='100%';
    // simple tiering by score
    const tier = score>=300? 'Tier 3' : score>=150? 'Tier 2' : 'Tier 1';
    // award starter points equal to score/10
    const points = Math.min(300, Math.floor(score/10));
    // update user in DB
    const db = MBAuth.getDB();
    const u = db.users.find(u=>u.id===newUser.id);
    if (u){ u.points += points; u.tier = tier; }
    MBAuth.setDB(db);
    MBAuth.pushNotification(newUser.id, `Psychometric complete! Tier set to ${tier}. (+${points} pts)`);
    
    // Add tier-specific welcome message
    let tierMessage = '';
    if (tier === 'Tier 1') {
      tierMessage = 'Welcome to Entry-Level! You have access to free tools, basic workshops, and Arduino kits on a borrowing system.';
    } else if (tier === 'Tier 2') {
      tierMessage = 'Welcome to Intermediate-Level! You now have access to college-subsidized IoT kits, mentorship support, and premium tools.';
    } else {
      tierMessage = 'Welcome to Advanced-Level! You have full access to premium subscriptions, advanced hardware, and funding opportunities.';
    }
    MBAuth.pushNotification(newUser.id, tierMessage);
    
    // Show personality test booking option
    showPersonalityTestBooking();
  }

  function startTestFlow(){
    const name=(nameEl.value||'').trim();
    const email=(emailEl.value||'').trim();
    const pwd=(pwdEl.value||'').trim();
    const branch=(branchEl.value||'').trim();
    const year=(yearEl.value||'').trim();
    if(!name||!email||!pwd){ toast('Fill name, email, password'); return; }
    try{ newUser = MBAuth.registerStudent({name,email,password:pwd,branch,year}); }
    catch(e){ toast(e.message||'Registration failed'); return; }
    // Start test
    buildQuestions(); idx=0; score=0;
    testSec.style.display='block';
    showQuestion();
  }

  // Bind
  startBtn.addEventListener('click', startTestFlow);
  document.querySelectorAll('[data-opt]')
    .forEach(btn=>btn.addEventListener('click', ()=> handleAnswer(btn.getAttribute('data-opt')) ));

  function showPersonalityTestBooking() {
    testSec.innerHTML = `
      <header class="card-header"><h2>Registration Complete!</h2></header>
      <div class="card-body">
        <p>✅ <strong>Psychometric Test Completed</strong></p>
        <p>Your tier has been assigned based on your performance. You can now:</p>
        <div style="display: flex; gap: 1rem; margin: 1.5rem 0; flex-wrap: wrap;">
          <button id="bookPersonalityBtn" class="btn primary">📋 Book Personality Test</button>
          <a href="login.html" class="btn">🚀 Continue to Login</a>
        </div>
        <div class="muted">
          <p><strong>About Personality Test:</strong></p>
          <p>The personality test helps us understand your work preferences, learning style, and team collaboration approach. This information helps admin assign appropriate mentors and project teams.</p>
        </div>
      </div>
    `;
    
    // Add event listener for personality test booking
    document.getElementById('bookPersonalityBtn').addEventListener('click', bookPersonalityTest);
  }
  
  function bookPersonalityTest() {
    const db = MBAuth.getDB();
    
    // Add booking request to admin notifications
    const bookingRequest = {
      id: 'pt' + Date.now(),
      type: 'personality_test_booking',
      studentId: newUser.id,
      studentName: newUser.name,
      studentEmail: newUser.email,
      requestDate: new Date().toISOString().slice(0, 10),
      status: 'pending',
      message: `${newUser.name} (${newUser.email}) has requested to book a personality test session.`
    };
    
    // Add to admin notifications
    db.notifications.push({
      id: 'n' + Date.now(),
      audience: 'admin',
      message: `New personality test booking request from ${newUser.name} (${newUser.email})`,
      type: 'booking_request',
      data: bookingRequest
    });
    
    // Add to events for admin dashboard
    if (!db.events.personalityTestBookings) {
      db.events.personalityTestBookings = [];
    }
    db.events.personalityTestBookings.push(bookingRequest);
    
    // Notify student
    MBAuth.pushNotification(newUser.id, 'Personality test booking request sent to admin. You will be contacted soon.');
    
    MBAuth.setDB(db);
    toast('Personality test booking request sent to admin!');
    
    // Update the UI
    document.getElementById('bookPersonalityBtn').textContent = '✅ Request Sent';
    document.getElementById('bookPersonalityBtn').disabled = true;
  }

  // seed data on load
  MBAuth.seedDemo();
})();
