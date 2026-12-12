/* ============================================================
   공통 스토리지 안전 래퍼 (file:// 및 브라우저 환경 호환)
============================================================ */
function safeGetStorage(storage, key) {
  try {
    return storage.getItem(key);
  } catch (e) {
    return null;
  }
}

function safeSetStorage(storage, key, value) {
  try {
    storage.setItem(key, value);
  } catch (e) {
    // 스토리지 제한 환경 무시
  }
}

function safeRemoveStorage(storage, key) {
  try {
    storage.removeItem(key);
  } catch (e) {
    // 무시
  }
}

/* ============================================================
   1. 재사용 가능한 UI 컴포넌트 초기화 (탭 · 아코디언 · 모달)
============================================================ */
function initTabs() {
  const tabContainers = document.querySelectorAll('[data-ui="tabs"]');

  tabContainers.forEach(container => {
    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));

    function selectTab(targetTab) {
      tabs.forEach(tab => {
        const isSelected = tab === targetTab;
        const panelId = tab.getAttribute('aria-controls');
        const panel = document.getElementById(panelId);
        const baseLabel = tab.getAttribute('data-label') || tab.textContent.replace(/^✓\s*/, '');

        tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        tab.textContent = isSelected ? `✓ ${baseLabel}` : baseLabel;

        if (panel) {
          panel.hidden = !isSelected;
        }
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab));

      tab.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const nextTab = tabs[(index + 1) % tabs.length];
          selectTab(nextTab);
          nextTab.focus();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prevTab = tabs[(index - 1 + tabs.length) % tabs.length];
          selectTab(prevTab);
          prevTab.focus();
        }
      });
    });
  });
}

function initAccordions() {
  const accordions = document.querySelectorAll('[data-ui="accordion"]');

  accordions.forEach(accordion => {
    const triggers = Array.from(accordion.querySelectorAll('.ui-accordion-trigger'));

    triggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        const nextState = !isExpanded;
        const panelId = trigger.getAttribute('aria-controls');
        const panel = document.getElementById(panelId);
        const badge = trigger.querySelector('.acc-badge');

        trigger.setAttribute('aria-expanded', nextState ? 'true' : 'false');
        if (badge) {
          badge.textContent = nextState ? '▲ 접기' : '▼ 펼치기';
        }
        if (panel) {
          panel.hidden = !nextState;
        }
      });

      trigger.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          triggers[(index + 1) % triggers.length].focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          triggers[(index - 1 + triggers.length) % triggers.length].focus();
        }
      });
    });
  });
}

let closeActiveModalFn = null;

function initModals() {
  const nutritionDetails = {
    diet: {
      title: '🥗 다이어트 식단 상세 영양 성분표',
      items: [
        '<strong>1일 총 열량:</strong> 1,180 kcal (기초대사량 맞춤 저열량 설계)',
        '<strong>탄수화물 · 단백질 · 지방 비율:</strong> 35% : 40% : 25%',
        '<strong>핵심 식이섬유:</strong> 28g 이상 (포만감 유지 및 혈당 스파이크 완화)',
        '<strong>대표 구성 메뉴:</strong> 수비드 닭가슴살 퀴노아 볼, 아보카도 연어 샐러드'
      ]
    },
    muscle: {
      title: '🥩 벌크업 식단 상세 영양 성분표',
      items: [
        '<strong>1일 총 열량:</strong> 2,450 kcal (근성장 목적 고영양 설계)',
        '<strong>탄수화물 · 단백질 · 지방 비율:</strong> 45% : 35% : 20%',
        '<strong>순수 단백질 함량:</strong> 1일 165g 이상 제공',
        '<strong>대표 구성 메뉴:</strong> 소고기 우둔살 스테이크 현미 도시락, 구운 연어·고구마 팩'
      ]
    },
    health: {
      title: '🥑 건강 유지 식단 상세 영양 성분표',
      items: [
        '<strong>1일 총 열량:</strong> 1,850 kcal (성인 평균 권장 칼로리 균형 설계)',
        '<strong>탄수화물 · 단백질 · 지방 비율:</strong> 45% : 25% : 30% (불포화 지방 중심)',
        '<strong>나트륨 제한:</strong> 1일 1,800mg 이하 저염 조리 원칙 적용',
        '<strong>대표 구성 메뉴:</strong> 올리브유 병아리콩 샐러드, 통곡물 닭가슴살 샌드위치'
      ]
    }
  };

  let activeModal = null;
  let lastTriggerBtn = null;

  function openModal(modal, triggerBtn) {
    const dietKey = triggerBtn.getAttribute('data-diet');
    if (dietKey && nutritionDetails[dietKey]) {
      const info = nutritionDetails[dietKey];
      document.getElementById('nutritionModalTitle').textContent = info.title;
      document.getElementById('nutritionModalBody').innerHTML =
        `<p>선택하신 맞춤 식단의 1일 기준 영양 분석 정보입니다.</p><ul>${info.items.map(li => `<li>${li}</li>`).join('')}</ul>`;
      const modalApplyBtn = document.getElementById('modalQuickApplyBtn');
      if (modalApplyBtn) {
        modalApplyBtn.setAttribute('data-apply-goal', dietKey);
      }
    }

    lastTriggerBtn = triggerBtn;
    activeModal = modal;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    const closeBtn = modal.querySelector('[data-modal-close]');
    if (closeBtn) {
      closeBtn.focus();
    }
  }

  function closeModal(restoreFocus = true) {
    if (!activeModal) return;
    activeModal.hidden = true;
    document.body.style.overflow = '';
    activeModal = null;

    if (restoreFocus && lastTriggerBtn) {
      lastTriggerBtn.focus();
    }
    lastTriggerBtn = null;
  }

  closeActiveModalFn = closeModal;

  document.querySelectorAll('[data-modal-target]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-modal-target');
      const modal = document.getElementById(targetId);
      if (modal) {
        openModal(modal, btn);
      }
    });
  });

  document.querySelectorAll('.ui-modal').forEach(modal => {
    modal.querySelectorAll('[data-modal-close]').forEach(closeBtn => {
      closeBtn.addEventListener('click', () => closeModal(true));
    });

    modal.addEventListener('click', e => {
      if (e.target === modal) {
        closeModal(true);
      }
    });
  });

  document.addEventListener('keydown', e => {
    if (!activeModal) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal(true);
      return;
    }

    if (e.key === 'Tab') {
      const focusables = Array.from(activeModal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'));
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

initTabs();
initAccordions();
initModals();

/* ============================================================
   2. 모바일 메뉴 · 현재 위치 표시 · 맨 위로 이동 버튼
============================================================ */
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mainNav = document.getElementById('mainNav');
const navLinks = document.querySelectorAll('#mainNav a');
const backToTopBtn = document.getElementById('backToTopBtn');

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
  if (window.scrollY > 300) {
    backToTopBtn.classList.add('show');
  } else {
    backToTopBtn.classList.remove('show');
  }
});

backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setActiveNav('#about');
  document.getElementById('mainContent').focus({ preventScroll: true });
});

window.addEventListener('hashchange', () => {
  if (window.location.hash) {
    setActiveNav(window.location.hash);
  } else {
    syncNavWithScroll();
  }
});

/* ============================================================
   3. 무료 체험 신청 폼 · 3단계 진행 바 · 임시 보관 및 복구
============================================================ */
const DRAFT_STORAGE_KEY = 'nutriai_apply_draft_v1';
const HISTORY_STORAGE_KEY = 'nutriai_apply_history_v1';

const applyForm = document.getElementById('applyForm');
const nameInput = document.getElementById('userName');
const emailInput = document.getElementById('userEmail');
const emailFeedback = document.getElementById('emailFeedback');
const goalSelect = document.getElementById('goal');
const hasAllergy = document.getElementById('hasAllergy');
const allergyInputBox = document.getElementById('allergyInputBox');
const allergyDetails = document.getElementById('allergyDetails');
const requestDetails = document.getElementById('requestDetails');
const requestFeedback = document.getElementById('requestFeedback');
const charCount = document.getElementById('charCount');
const errorMessage = document.getElementById('errorMessage');
const btnNext = document.getElementById('btnNext');

const recoveryBanner = document.getElementById('recoveryBanner');
const recoveryBannerText = document.getElementById('recoveryBannerText');
const btnBannerReset = document.getElementById('btnBannerReset');
const btnResetDraft = document.getElementById('btnResetDraft');
const autosaveStatus = document.getElementById('autosaveStatus');
const stepIndicators = document.querySelectorAll('.step-indicator');

let currentStep = 'step1';
let isRequestValid = false;
let isEmailValid = false;

function updateStepProgress(activeStep) {
  const order = ['step1', 'step2', 'step3'];
  const activeIdx = order.indexOf(activeStep);

  stepIndicators.forEach((item, idx) => {
    item.classList.remove('done');
    item.removeAttribute('aria-current');

    if (idx < activeIdx) {
      item.classList.add('done');
    } else if (idx === activeIdx) {
      item.setAttribute('aria-current', 'step');
    }
  });
}

function toggleAllergyField(checked, shouldFocus = false) {
  if (checked) {
    allergyInputBox.style.display = 'block';
    allergyDetails.disabled = false;
    allergyDetails.setAttribute('aria-required', 'true');
    if (shouldFocus) {
      allergyDetails.focus();
    }
  } else {
    allergyInputBox.style.display = 'none';
    allergyDetails.disabled = true;
    allergyDetails.removeAttribute('aria-required');
    allergyDetails.removeAttribute('aria-invalid');
    allergyDetails.value = '';
  }
}

function updateEmailValidationUI() {
  const val = emailInput.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (val.length === 0) {
    emailFeedback.textContent = '';
    emailInput.removeAttribute('aria-invalid');
    isEmailValid = false;
  } else if (!emailRegex.test(val)) {
    emailFeedback.textContent = '❌ 올바른 이메일 형식을 입력해주세요. (예: nutri@example.com)';
    emailFeedback.style.color = '#991b1b';
    emailInput.setAttribute('aria-invalid', 'true');
    isEmailValid = false;
  } else {
    emailFeedback.textContent = '✅ 올바른 이메일 형식입니다.';
    emailFeedback.style.color = '#14532d';
    emailInput.setAttribute('aria-invalid', 'false');
    isEmailValid = true;
  }
}

function updateRequestValidationUI() {
  const len = requestDetails.value.trim().length;
  charCount.textContent = `${len}/100자`;

  if (len === 0) {
    requestFeedback.textContent = '';
    requestDetails.removeAttribute('aria-invalid');
    isRequestValid = false;
  } else if (len < 10) {
    requestFeedback.textContent = `❌ 최소 10자 이상 입력해주세요. (현재 ${len}자)`;
    requestFeedback.style.color = '#991b1b';
    requestDetails.setAttribute('aria-invalid', 'true');
    isRequestValid = false;
  } else {
    requestFeedback.textContent = '✅ 입력 조건이 충족되었습니다.';
    requestFeedback.style.color = '#14532d';
    requestDetails.setAttribute('aria-invalid', 'false');
    isRequestValid = true;
  }
}

function populateConfirmScreen() {
  document.getElementById('confirmName').textContent = nameInput.value.trim();
  document.getElementById('confirmEmail').textContent = emailInput.value.trim();
  document.getElementById('confirmGoal').textContent =
    goalSelect.selectedIndex > 0 ? goalSelect.options[goalSelect.selectedIndex].text : '';

  let finalRequest = requestDetails.value.trim();
  if (hasAllergy.checked && allergyDetails.value.trim()) {
    finalRequest += ` [알레르기 주의: ${allergyDetails.value.trim()}]`;
  }
  document.getElementById('confirmRequest').textContent = finalRequest;
}

function showStep(stepName) {
  document.getElementById('step1-input').classList.toggle('active', stepName === 'step1');
  document.getElementById('step2-confirm').classList.toggle('active', stepName === 'step2');
  document.getElementById('step3-complete').classList.toggle('active', stepName === 'step3');
  updateStepProgress(stepName);
  if (stepName === 'step1' || stepName === 'step2') {
    currentStep = stepName;
  }
}

function saveDraftState() {
  const hasAnyValue =
    nameInput.value.trim() !== '' ||
    emailInput.value.trim() !== '' ||
    goalSelect.value !== '' ||
    hasAllergy.checked ||
    allergyDetails.value.trim() !== '' ||
    requestDetails.value.trim() !== '';

  if (!hasAnyValue) {
    safeRemoveStorage(sessionStorage, DRAFT_STORAGE_KEY);
    autosaveStatus.textContent = '💾 작성 중인 내용은 현재 탭에서 자동 임시 보관됩니다.';
    return;
  }

  const now = new Date();
  const timeStr = now.toTimeString().slice(0, 8);

  const draft = {
    step: currentStep,
    userName: nameInput.value,
    userEmail: emailInput.value,
    goal: goalSelect.value,
    hasAllergy: hasAllergy.checked,
    allergyDetails: allergyDetails.value,
    requestDetails: requestDetails.value,
    savedAt: timeStr
  };

  safeSetStorage(sessionStorage, DRAFT_STORAGE_KEY, JSON.stringify(draft));
  autosaveStatus.textContent = `💾 임시 보관 완료 (${timeStr}) · 새로고침해도 이어서 작성할 수 있습니다.`;
}

function clearDraftAndResetForm(announceText) {
  safeRemoveStorage(sessionStorage, DRAFT_STORAGE_KEY);
  applyForm.reset();
  clearInvalidStates();
  toggleAllergyField(false, false);

  emailFeedback.textContent = '';
  requestFeedback.textContent = '';
  charCount.textContent = '0/100자';
  isEmailValid = false;
  isRequestValid = false;
  errorMessage.style.display = 'none';

  recoveryBanner.classList.remove('show');
  autosaveStatus.textContent = announceText || '💾 임시 저장 내역이 삭제되고 입력 폼이 초기화되었습니다.';

  showStep('step1');
}

function restoreDraftOnLoad() {
  const raw = safeGetStorage(sessionStorage, DRAFT_STORAGE_KEY);
  if (!raw) return;

  try {
    const draft = JSON.parse(raw);
    nameInput.value = draft.userName || '';
    emailInput.value = draft.userEmail || '';
    goalSelect.value = draft.goal || '';
    hasAllergy.checked = Boolean(draft.hasAllergy);
    toggleAllergyField(hasAllergy.checked, false);
    if (hasAllergy.checked) {
      allergyDetails.value = draft.allergyDetails || '';
    }
    requestDetails.value = draft.requestDetails || '';

    updateEmailValidationUI();
    updateRequestValidationUI();

    const targetStep = draft.step === 'step2' ? 'step2' : 'step1';
    if (targetStep === 'step2') {
      populateConfirmScreen();
    }
    showStep(targetStep);

    const stepLabel = targetStep === 'step2' ? '2단계: 입력 내용 확인 화면' : '1단계: 신청 정보 입력 화면';
    recoveryBannerText.textContent = `🔄 새로고침 전 작성 중이던 내용(${stepLabel})을 복구했습니다. 이어서 진행하거나 초기화할 수 있습니다.`;
    recoveryBanner.classList.add('show');
    autosaveStatus.textContent = `💾 복구된 임시 데이터 (${draft.savedAt || '방금 전'} 저장)`;
  } catch (err) {
    safeRemoveStorage(sessionStorage, DRAFT_STORAGE_KEY);
  }
}

/* 14주차 사용성 개선: 추천 식단 탭·모달에서 목표 자동 선택 후 신청 폼으로 바로 이동 */
document.querySelectorAll('[data-apply-goal]').forEach(btn => {
  btn.addEventListener('click', () => {
    const chosenGoal = btn.getAttribute('data-apply-goal');
    if (closeActiveModalFn) {
      closeActiveModalFn(false);
    }
    showStep('step1');
    goalSelect.value = chosenGoal;
    goalSelect.removeAttribute('aria-invalid');
    saveDraftState();

    const goalLabel = goalSelect.options[goalSelect.selectedIndex].text;
    autosaveStatus.textContent = `✨ [${goalLabel}] 목표가 자동 선택되었습니다. 이름과 이메일을 입력해주세요.`;

    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      nameInput.focus();
    }, 350);
  });
});

hasAllergy.addEventListener('change', e => {
  toggleAllergyField(e.target.checked, true);
  saveDraftState();
});

nameInput.addEventListener('input', saveDraftState);
emailInput.addEventListener('input', () => {
  updateEmailValidationUI();
  saveDraftState();
});
goalSelect.addEventListener('change', saveDraftState);
allergyDetails.addEventListener('input', saveDraftState);
requestDetails.addEventListener('input', () => {
  updateRequestValidationUI();
  saveDraftState();
});

btnBannerReset.addEventListener('click', () => {
  clearDraftAndResetForm('💾 복구된 임시 저장값을 지우고 처음부터 다시 시작합니다.');
  nameInput.focus();
});

btnResetDraft.addEventListener('click', () => {
  clearDraftAndResetForm('💾 작성 중인 임시 데이터를 초기화했습니다.');
  nameInput.focus();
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
  if (!email || !isEmailValid) {
    showError('❌ 입력 오류: 올바른 이메일 주소를 입력해주세요.', emailInput);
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

    populateConfirmScreen();

    btnNext.disabled = false;
    btnNext.textContent = originalText;

    showStep('step2');
    saveDraftState();
    document.getElementById('step2Heading').focus();
  }, 800);
});

document.getElementById('btnEdit').addEventListener('click', () => {
  showStep('step1');
  saveDraftState();
  nameInput.focus();
});

/* ============================================================
   4. 최종 신청 확정 · 내역 영구 저장(localStorage) · 필터링
============================================================ */
let historyData = [];
let currentFilter = 'all';

function loadHistoryFromStorage() {
  const raw = safeGetStorage(localStorage, HISTORY_STORAGE_KEY);
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      historyData = parsed;
    }
  } catch (e) {
    safeRemoveStorage(localStorage, HISTORY_STORAGE_KEY);
  }
}

function saveHistoryToStorage() {
  safeSetStorage(localStorage, HISTORY_STORAGE_KEY, JSON.stringify(historyData));
}

document.getElementById('btnSubmitFinal').addEventListener('click', () => {
  const finalName = nameInput.value.trim();
  const finalEmail = emailInput.value.trim();
  const goalText = goalSelect.options[goalSelect.selectedIndex].text;
  const goalValue = goalSelect.value;
  let finalRequest = requestDetails.value.trim();
  if (hasAllergy.checked && allergyDetails.value.trim()) {
    finalRequest += ` (알레르기: ${allergyDetails.value.trim()})`;
  }

  document.getElementById('finalName').textContent = finalName;

  historyData.push({
    id: Date.now(),
    name: finalName,
    email: finalEmail,
    goalText: goalText,
    goalValue: goalValue,
    requestSummary: finalRequest
  });
  saveHistoryToStorage();

  safeRemoveStorage(sessionStorage, DRAFT_STORAGE_KEY);
  applyForm.reset();
  clearInvalidStates();
  toggleAllergyField(false, false);
  emailFeedback.textContent = '';
  requestFeedback.textContent = '';
  charCount.textContent = '0/100자';
  isEmailValid = false;
  isRequestValid = false;
  errorMessage.style.display = 'none';
  recoveryBanner.classList.remove('show');
  autosaveStatus.textContent = '💾 작성 중인 내용은 현재 탭에서 자동 임시 보관됩니다.';
  currentStep = 'step1';
// 교안 06번 반영: 새 신청 확정 시 방금 등록한 내역이 바로 보이도록 '전체' 필터로 자동 전환
  currentFilter = 'all';
  filterBtns.forEach(b => {
    const key = b.getAttribute('data-filter');
    const isPressed = key === 'all';
    b.setAttribute('aria-pressed', String(isPressed));
    b.textContent = isPressed ? `✓ ${filterLabels[key]}` : filterLabels[key];
  });
  renderHistory();
  showStep('step3');
  document.getElementById('step3Heading').focus();
});

document.getElementById('btnRestart').addEventListener('click', () => {
  clearDraftAndResetForm('💾 새로운 신청을 위해 입력 폼이 초기화되었습니다.');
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

      const infoWrap = document.createElement('div');
      const titleLine = document.createElement('div');
      titleLine.innerHTML = `<strong>${item.name}</strong> <span>[${item.goalText}]</span>`;

      const metaLine = document.createElement('div');
      metaLine.className = 'history-meta';
      metaLine.textContent = `${item.email ? item.email + ' · ' : ''}${item.requestSummary || ''}`;

      infoWrap.appendChild(titleLine);
      if (metaLine.textContent) {
        infoWrap.appendChild(metaLine);
      }

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn-cancel';
      cancelBtn.textContent = '✕ 신청 취소';
      cancelBtn.setAttribute('aria-label', `${item.name}님의 ${item.goalText} 신청 취소`);
      cancelBtn.addEventListener('click', () => {
        historyData = historyData.filter(h => h.id !== item.id);
        saveHistoryToStorage();
        renderHistory();
      });

      li.appendChild(infoWrap);
      li.appendChild(cancelBtn);
      list.appendChild(li);
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  loadHistoryFromStorage();
  renderHistory();
  restoreDraftOnLoad();

  if (window.location.hash) {
    setActiveNav(window.location.hash);
  } else {
    syncNavWithScroll();
  }
});
