/* ============================================================
   1. 재사용 가능한 UI 컴포넌트 초기화 함수 (탭 · 아코디언 · 모달)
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

  function closeModal() {
    if (!activeModal) return;
    activeModal.hidden = true;
    document.body.style.overflow = '';
    activeModal = null;

    if (lastTriggerBtn) {
      lastTriggerBtn.focus();
      lastTriggerBtn = null;
    }
  }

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
      closeBtn.addEventListener('click', closeModal);
    });

    modal.addEventListener('click', e => {
      if (e.target === modal) {
        closeModal();
      }
    });
  });

  document.addEventListener('keydown', e => {
    if (!activeModal) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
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
   2. 모바일 메뉴 열기/닫기 및 반응형 제어
============================================================ */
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

/* ============================================================
   3. 현재 위치 표시 (클릭 · 스크롤 · 새로고침 · 뒤로 가기)
============================================================ */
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

/* ============================================================
   4. 무료 체험 신청 폼 · 검증 · 13주차 작성 상태 임시 보관 및 복구
============================================================ */
const DRAFT_STORAGE_KEY = 'nutriai_apply_draft_v1';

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

let currentStep = 'step1'; // 'step1' 또는 'step2'
let isRequestValid = false;
let isEmailValid = false;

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
  if (stepName === 'step1' || stepName === 'step2') {
    currentStep = stepName;
  }
}

// 현재 탭(sessionStorage)에 작성 중인 입력값·선택값·진행 단계 저장
function saveDraftState() {
  const hasAnyValue =
    nameInput.value.trim() !== '' ||
    emailInput.value.trim() !== '' ||
    goalSelect.value !== '' ||
    hasAllergy.checked ||
    allergyDetails.value.trim() !== '' ||
    requestDetails.value.trim() !== '';

  if (!hasAnyValue) {
    sessionStorage.removeItem(DRAFT_STORAGE_KEY);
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

  sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  autosaveStatus.textContent = `💾 임시 보관 완료 (${timeStr}) · 새로고침해도 이어서 작성할 수 있습니다.`;
}

// 임시 저장값 삭제 및 초기 상태 복귀
function clearDraftAndResetForm(announceText) {
  sessionStorage.removeItem(DRAFT_STORAGE_KEY);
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

// 새로고침 시 임시 저장된 작성 상태 복구
function restoreDraftOnLoad() {
  const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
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
    sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  }
}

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
    saveDraftState(); // 2단계 진입 상태도 임시 저장하여 새로고침 시 Step 2로 복구
    document.getElementById('step2Heading').focus();
  }, 800);
});

document.getElementById('btnEdit').addEventListener('click', () => {
  showStep('step1');
  saveDraftState();
  nameInput.focus();
});

/* ============================================================
   5. 최종 신청 확정 (임시값 삭제) 및 신청 내역 목록 필터링
============================================================ */
let historyData = [];
let currentFilter = 'all';

document.getElementById('btnSubmitFinal').addEventListener('click', () => {
  const finalName = nameInput.value.trim();
  const goalText = goalSelect.options[goalSelect.selectedIndex].text;
  const goalValue = goalSelect.value;

  document.getElementById('finalName').textContent = finalName;

  historyData.push({
    id: Date.now(),
    name: finalName,
    goalText: goalText,
    goalValue: goalValue
  });

  // 최종 저장 성공 시 임시 보관된 작성 상태 삭제 및 폼 리셋
  sessionStorage.removeItem(DRAFT_STORAGE_KEY);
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
      li.innerHTML = `<div><strong>${item.name}</strong> <span>[${item.goalText}]</span></div>`;

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn-cancel';
      cancelBtn.textContent = '✕ 신청 취소';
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

window.addEventListener('DOMContentLoaded', () => {
  restoreDraftOnLoad();

  if (window.location.hash) {
    setActiveNav(window.location.hash);
  } else {
    syncNavWithScroll();
  }
});
