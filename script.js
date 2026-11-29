/* ============================================================
   1. 재사용 가능한 UI 컴포넌트 초기화 함수 (12주차 핵심)
   - initTabs(): data-ui="tabs" 컨테이너를 모두 자동 초기화
   - initAccordions(): data-ui="accordion" 컨테이너를 모두 자동 초기화
   - initModals(): data-modal-target 버튼과 .ui-modal 대화상자를 연결
============================================================ */

// [컴포넌트 1] 재사용 가능한 탭 (Tabs)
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

// [컴포넌트 2] 재사용 가능한 아코디언 (Accordion)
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

// [컴포넌트 3] 재사용 가능한 모달 대화상자 (Modal)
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
    // 영양 성분표 모달인 경우 클릭한 버튼의 data-diet 속성에 맞춰 내용 갱신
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

  // 모달 열기 버튼 연결
  document.querySelectorAll('[data-modal-target]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-modal-target');
      const modal = document.getElementById(targetId);
      if (modal) {
        openModal(modal, btn);
      }
    });
  });

  // 모달 닫기 버튼 및 배경 클릭 연결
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

  // Esc 키 닫기 및 모달 내부 초점 가두기(Focus Trap)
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

// 페이지 로드 시 3종 UI 컴포넌트 실행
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

window.addEventListener('DOMContentLoaded', () => {
  if (window.location.hash) {
    setActiveNav(window.location.hash);
  } else {
    syncNavWithScroll();
  }
});

/* ============================================================
   4. 무료 체험 신청 폼 조건부 입력 · 실시간 검증 · 제출 상태 처리
============================================================ */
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
    document.getElementById('step2Heading').focus();
  }, 1000);
});

document.getElementById('btnEdit').addEventListener('click', () => {
  document.getElementById('step2-confirm').classList.remove('active');
  document.getElementById('step1-input').classList.add('active');
  nameInput.focus();
});

/* ============================================================
   5. 신청 내역 목록 필터링 및 결과 안내
============================================================ */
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
