/* ------------------------------------------------
   1. 모바일 메뉴 열기/닫기 및 반응형 제어
------------------------------------------------- */
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mainNav = document.getElementById('mainNav');
const navLinks = document.querySelectorAll('#mainNav a');

function closeMobileMenu() {
  mobileMenuBtn.setAttribute('aria-expanded', 'false');
  mobileMenuBtn.textContent = '메뉴 열기 ☰';
  mainNav.classList.remove('open');
}

function openMobileMenu() {
  mobileMenuBtn.setAttribute('aria-expanded', 'true');
  mobileMenuBtn.textContent = '메뉴 닫기 ✕';
  mainNav.classList.add('open');
}

mobileMenuBtn.addEventListener('click', function() {
  const isExpanded = this.getAttribute('aria-expanded') === 'true';
  if (isExpanded) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 768) {
    closeMobileMenu();
  }
});

/* ------------------------------------------------
   2. 현재 위치 표시 (클릭 · 스크롤 · 새로고침 · 뒤로 가기)
------------------------------------------------- */
const sections = document.querySelectorAll('section');
let isManualNavigating = false;

function setActiveNav(targetHash) {
  let matched = false;
  navLinks.forEach(link => {
    if (link.getAttribute('href') === targetHash) {
      link.setAttribute('aria-current', 'page');
      matched = true;
    } else {
      link.removeAttribute('aria-current');
    }
  });
  if (!matched && navLinks.length > 0) {
    navLinks[0].setAttribute('aria-current', 'page');
  }
}

function syncNavWithScroll() {
  let currentId = sections[0].getAttribute('id');

  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 20) {
    currentId = sections[sections.length - 1].getAttribute('id');
  } else {
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 160) {
        currentId = section.getAttribute('id');
      }
    });
  }
  setActiveNav(`#${currentId}`);
}

navLinks.forEach(link => {
  link.addEventListener('click', function() {
    const targetHash = this.getAttribute('href');
    setActiveNav(targetHash);
    isManualNavigating = true;
    setTimeout(() => { isManualNavigating = false; }, 600);

    if (window.innerWidth <= 768) {
      closeMobileMenu();
    }
  });
});

window.addEventListener('scroll', () => {
  if (!isManualNavigating) {
    syncNavWithScroll();
  }
});

window.addEventListener('hashchange', () => {
  if (window.location.hash) {
    setActiveNav(window.location.hash);
  } else {
    syncNavWithScroll();
  }
});

window.addEventListener('DOMContentLoaded', () => {
  if (window.location.hash) {
    setActiveNav(window.location.hash);
  } else {
    syncNavWithScroll();
  }
});

/* ------------------------------------------------
   3. 추천 식단 탭 UI (키보드 화살표 이동 및 선택 기호 표시)
------------------------------------------------- */
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const tabLabels = ['🥗 다이어트 식단', '🥩 벌크업 식단', '🥑 건강 유지 식단'];

function activateTab(index) {
  tabBtns.forEach((btn, i) => {
    const isSelected = i === index;
    btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    btn.setAttribute('tabindex', isSelected ? '0' : '-1');
    btn.textContent = isSelected ? `✓ ${tabLabels[i]}` : tabLabels[i];
  });

  tabContents.forEach((panel, i) => {
    panel.hidden = i !== index;
  });
}

tabBtns.forEach((btn, index) => {
  btn.addEventListener('click', () => activateTab(index));

  btn.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') {
      const next = (index + 1) % tabBtns.length;
      activateTab(next);
      tabBtns[next].focus();
    } else if (e.key === 'ArrowLeft') {
      const prev = (index - 1 + tabBtns.length) % tabBtns.length;
      activateTab(prev);
      tabBtns[prev].focus();
    }
  });
});

/* ------------------------------------------------
   4. 폼 조건부 입력 · 실시간 검증 · 제출 상태 처리
------------------------------------------------- */
const applyForm = document.getElementById('applyForm');
const nameInput = document.getElementById('userName');
const emailInput = document.getElementById('userEmail');
const goalSelect = document.getElementById('goal');
const hasAllergy = document.getElementById('hasAllergy');
const allergyInputBox = document.getElementById('allergyInputBox');
const allergyDetails = document.getElementById('allergyDetails');
const requestDetails = document.getElementById('requestDetails');
const requestFeedback = document.getElementById('requestFeedback');
const charCount = document.getElementById('charCount');
const errorMessage = document.getElementById('errorMessage');
const btnNext = document.getElementById('btnNext');

let isRequestValid = false;

hasAllergy.addEventListener('change', e => {
  if (e.target.checked) {
    allergyInputBox.style.display = 'block';
    allergyDetails.disabled = false;
    allergyDetails.setAttribute('aria-required', 'true');
    allergyDetails.focus();
  } else {
    allergyInputBox.style.display = 'none';
    allergyDetails.disabled = true;
    allergyDetails.removeAttribute('aria-required');
    allergyDetails.removeAttribute('aria-invalid');
    allergyDetails.value = '';
  }
});

requestDetails.addEventListener('input', e => {
  const len = e.target.value.trim().length;
  charCount.textContent = `${len}/100자`;

  if (len === 0) {
    requestFeedback.textContent = '';
    requestDetails.removeAttribute('aria-invalid');
    isRequestValid = false;
  } else if (len < 10) {
    requestFeedback.textContent = '❌ 최소 10자 이상 입력해주세요. (현재 ' + len + '자)';
    requestFeedback.style.color = '#991b1b';
    requestDetails.setAttribute('aria-invalid', 'true');
    isRequestValid = false;
  } else {
    requestFeedback.textContent = '✅ 입력 조건이 충족되었습니다.';
    requestFeedback.style.color = '#14532d';
    requestDetails.setAttribute('aria-invalid', 'false');
    isRequestValid = true;
  }
});

function showError(msg, focusTarget) {
  errorMessage.textContent = msg;
  errorMessage.style.display = 'block';
  if (focusTarget) {
    focusTarget.setAttribute('aria-invalid', 'true');
    focusTarget.focus();
  }
}

function clearInvalidStates() {
  [nameInput, emailInput, goalSelect, allergyDetails, requestDetails].forEach(el => {
    el.removeAttribute('aria-invalid');
  });
}

applyForm.addEventListener('submit', function(e) {
  e.preventDefault();
  clearInvalidStates();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const goal = goalSelect.value;
  const reqVal = requestDetails.value.trim();

  if (!name) {
    showError('❌ 필수 오류: 이름을 입력해주세요.', nameInput);
    return;
  }
  if (!email) {
    showError('❌ 필수 오류: 이메일 주소를 입력해주세요.', emailInput);
    return;
  }
  if (!goal) {
    showError('❌ 필수 오류: 건강 목표를 선택해주세요.', goalSelect);
    return;
  }
  if (hasAllergy.checked && allergyDetails.value.trim() === '') {
    showError('❌ 필수 오류: 알레르기 유발 식품을 입력해주세요.', allergyDetails);
    return;
  }
  if (!reqVal || !isRequestValid) {
    showError('❌ 입력 오류: 추가 요청사항을 10자 이상 작성해주세요.', requestDetails);
    return;
  }

  errorMessage.style.display = 'none';

  const originalText = btnNext.textContent;
  btnNext.disabled = true;
  btnNext.textContent = '⏳ 데이터 검증 및 전송 중...';

  setTimeout(() => {
    if (name.includes('오류')) {
      showError('⚠️ 전송 실패: 일시적인 오류가 발생했습니다. 입력값은 유지되니 다시 시도해주세요.', nameInput);
      btnNext.disabled = false;
      btnNext.textContent = originalText;
      return;
    }

    document.getElementById('confirmName').textContent = name;
    document.getElementById('confirmEmail').textContent = email;
    document.getElementById('confirmGoal').textContent = goalSelect.options[goalSelect.selectedIndex].text;

    let finalRequest = reqVal;
    if (hasAllergy.checked) {
      finalRequest += ` [알레르기 주의: ${allergyDetails.value.trim()}]`;
    }
    document.getElementById('confirmRequest').textContent = finalRequest;

    btnNext.disabled = false;
    btnNext.textContent = originalText;

    document.getElementById('step1-input').classList.remove('active');
    document.getElementById('step2-confirm').classList.add('active');
    // 키보드 사용자를 위해 다음 단계 제목으로 초점 이동
    document.getElementById('step2Heading').focus();
  }, 1000);
});

document.getElementById('btnEdit').addEventListener('click', () => {
  document.getElementById('step2-confirm').classList.remove('active');
  document.getElementById('step1-input').classList.add('active');
  nameInput.focus();
});

/* ------------------------------------------------
   5. 목록 필터링 및 결과 안내 (접근 가능한 버튼 이름 포함)
------------------------------------------------- */
let historyData = [];
let currentFilter = 'all';

document.getElementById('btnSubmitFinal').addEventListener('click', () => {
  const finalName = nameInput.value.trim();
  document.getElementById('finalName').textContent = finalName;

  historyData.push({
    id: Date.now(),
    name: finalName,
    goalText: goalSelect.options[goalSelect.selectedIndex].text,
    goalValue: goalSelect.value
  });

  renderHistory();

  document.getElementById('step2-confirm').classList.remove('active');
  document.getElementById('step3-complete').classList.add('active');
  document.getElementById('step3Heading').focus();
});

document.getElementById('btnRestart').addEventListener('click', () => {
  applyForm.reset();
  clearInvalidStates();
  allergyInputBox.style.display = 'none';
  allergyDetails.disabled = true;
  allergyDetails.removeAttribute('aria-required');
  charCount.textContent = '0/100자';
  requestFeedback.textContent = '';
  isRequestValid = false;
  errorMessage.style.display = 'none';

  document.getElementById('step3-complete').classList.remove('active');
  document.getElementById('step1-input').classList.add('active');
  nameInput.focus();
});

const filterBtns = document.querySelectorAll('.filter-btn');
const filterLabels = {
  all: '전체',
  diet: '다이어트',
  muscle: '벌크업',
  health: '건강 유지'
};

filterBtns.forEach(btn => {
  btn.addEventListener('click', function() {
    const selected = this.getAttribute('data-filter');
    filterBtns.forEach(b => {
      const key = b.getAttribute('data-filter');
      const isPressed = key === selected;
      b.setAttribute('aria-pressed', isPressed ? 'true' : 'false');
      b.textContent = isPressed ? `✓ ${filterLabels[key]}` : filterLabels[key];
    });
    currentFilter = selected;
    renderHistory();
  });
});

function renderHistory() {
  const list = document.getElementById('historyList');
  const emptyMsg = document.getElementById('emptyHistoryMessage');
  const countSpan = document.getElementById('listCount');

  list.innerHTML = '';

  const filteredData = currentFilter === 'all'
    ? historyData
    : historyData.filter(item => item.goalValue === currentFilter);

  countSpan.textContent = filteredData.length;

  if (historyData.length === 0) {
    emptyMsg.textContent = '현재 누적된 신청 내역이 없습니다. 상단에서 무료 체험을 신청해 보세요.';
    emptyMsg.style.display = 'block';
  } else if (filteredData.length === 0) {
    emptyMsg.textContent = '선택한 건강 목표 조건에 해당하는 신청 내역이 없습니다.';
    emptyMsg.style.display = 'block';
  } else {
    emptyMsg.style.display = 'none';

    filteredData.forEach(item => {
      const li = document.createElement('li');
      li.className = 'history-item';
      li.innerHTML = `<div><strong>${item.name}</strong> <span>[${item.goalText}]</span></div>`;

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn-cancel';
      cancelBtn.textContent = '✕ 신청 취소';
      // 11주차: 스크린 리더 사용자가 어떤 항목을 취소하는지 알 수 있도록 구체적 레이블 부여
      cancelBtn.setAttribute('aria-label', `${item.name}님의 ${item.goalText} 신청 취소`);
      cancelBtn.addEventListener('click', () => {
        historyData = historyData.filter(h => h.id !== item.id);
        renderHistory();
      });

      li.appendChild(cancelBtn);
      list.appendChild(li);
    });
  }
}
