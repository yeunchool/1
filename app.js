/* ==========================================================================
   예은교회 기도수첩 - 비즈니스 로직 및 상태 관리 (app.js)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // ==================== 1. 상태 데이터 모델 (State Management) ====================
  let state = {
    saints: [],
    prayers: [],
    activeTab: "saints",
    filters: {
      search: "",
      status: "all",      // 'all' | 'praying' | 'answered'
      category: "all"     // 'all' | 'church' | 'family' | 'health' | 'personal' | 'mission'
    },
    activeSaintId: null, // 상세 모달 조회 중인 성도 ID
    theme: "auto"        // 'auto' | 'light' | 'dark'
  };

  // 카테고리 정보 한글 맵핑
  const categoryMap = {
    church: { name: "⛪ 예배/교회", class: "church" },
    family: { name: "🏡 가정/가족", class: "family" },
    health: { name: "🩺 건강/치유", class: "health" },
    personal: { name: "🌱 개인/영적", class: "personal" },
    mission: { name: "📢 전도/선교", class: "mission" }
  };

  // ==================== 2. 샘플 데이터 (초기 사용자 경험 제공용) ====================
  const defaultSaints = [
    { id: "saint-1", name: "김예은", phone: "010-1234-5678", createdAt: Date.now() - 1000 * 60 * 60 * 24 * 10 },
    { id: "saint-2", name: "이삭 목사님", phone: "010-8765-4321", createdAt: Date.now() - 1000 * 60 * 60 * 24 * 8 },
    { id: "saint-3", name: "박수진", phone: "010-5555-7777", createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5 }
  ];

  const defaultPrayers = [
    {
      id: "prayer-1",
      saintId: "saint-1",
      content: "예은교회 새 예배당 건축과 믿음의 공동체 영적 성장을 위해 성령 충만하게 하소서.",
      category: "church",
      isAnswered: true,
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 9,
      answeredAt: Date.now() - 1000 * 60 * 60 * 24 * 3
    },
    {
      id: "prayer-2",
      saintId: "saint-1",
      content: "가족 모두가 강건하고 영적으로 깨어 있게 하시며 직장에서 믿음의 선한 영향력을 끼치도록 하소서.",
      category: "family",
      isAnswered: false,
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 8,
      answeredAt: null
    },
    {
      id: "prayer-3",
      saintId: "saint-2",
      content: "매 주일 강단에 서실 때 성령의 능력으로 충만케 하시고 말씀의 은혜가 충만히 흘러가게 하소서.",
      category: "church",
      isAnswered: false,
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
      answeredAt: null
    },
    {
      id: "prayer-4",
      saintId: "saint-2",
      content: "해외 협력 선교사님들의 사역과 안전을 보장해 주시고 핍박 받는 지체들이 믿음으로 견디게 하소서.",
      category: "mission",
      isAnswered: false,
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
      answeredAt: null
    },
    {
      id: "prayer-5",
      saintId: "saint-3",
      content: "어머님의 무릎 관절 수술이 안전하고 온전히 잘 끝나며 재활 치료에도 온전한 치유의 은혜를 더하소서.",
      category: "health",
      isAnswered: true,
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 4,
      answeredAt: Date.now() - 1000 * 60 * 60 * 12
    },
    {
      id: "prayer-6",
      saintId: "saint-3",
      content: "매일 아침 말씀과 묵상으로 하루를 시작하는 영적 루틴이 깊이 자리 잡게 하소서.",
      category: "personal",
      isAnswered: false,
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
      answeredAt: null
    }
  ];

  // ==================== 3. DOM 요소 탐색 (DOM Selectors) ====================
  const headerLarge = document.getElementById("headerLarge");
  const headerCompact = document.getElementById("headerCompact");
  const headerSummary = document.getElementById("headerSummary");
  const oneUiHeader = document.querySelector(".oneui-header");

  const viewSaints = document.getElementById("viewSaints");
  const viewTimeline = document.getElementById("viewTimeline");
  const viewSettings = document.getElementById("viewSettings");
  
  const saintsGrid = document.getElementById("saintsGrid");
  const timelineList = document.getElementById("timelineList");
  
  const bottomNavItems = document.querySelectorAll(".bottom-nav .nav-item");
  const fabAdd = document.getElementById("fabAdd");

  // 모달/바텀시트 오버레이 요소들
  const overlayAddSaint = document.getElementById("overlayAddSaint");
  const overlayAddPrayer = document.getElementById("overlayAddPrayer");
  const overlaySaintDetail = document.getElementById("overlaySaintDetail");

  // 입력 폼 요소들
  const formAddSaint = document.getElementById("formAddSaint");
  const formAddPrayer = document.getElementById("formAddPrayer");
  const prayerTargetSaint = document.getElementById("prayerTargetSaint");
  const targetSaintSelectWrapper = document.getElementById("targetSaintSelectWrapper");

  // 검색창 요소들
  const searchSaintInput = document.getElementById("searchSaintInput");
  const btnClearSearchSaint = document.getElementById("btnClearSearchSaint");
  const searchTimelineInput = document.getElementById("searchTimelineInput");
  const btnClearSearchTimeline = document.getElementById("btnClearSearchTimeline");

  // 필터 요소들
  const filterPillsStatus = document.querySelectorAll("#filterPillsStatus .pill");
  const filterPillsCategory = document.querySelectorAll("#filterPillsCategory .pill");

  // 설정 페이지 요소들
  const btnToggleTheme = document.getElementById("btnToggleTheme");
  const themeIcon = document.getElementById("themeIcon");
  const themeDesc = document.getElementById("themeDesc");
  const btnExportData = document.getElementById("btnExportData");
  const importFile = document.getElementById("importFile");
  const btnClearData = document.getElementById("btnClearData");

  // 상세 모달 요소들
  const detailSaintName = document.getElementById("detailSaintName");
  const detailTotalCount = document.getElementById("detailTotalCount");
  const detailPrayingCount = document.getElementById("detailPrayingCount");
  const detailAnsweredCount = document.getElementById("detailAnsweredCount");
  const saintPrayerList = document.getElementById("saintPrayerList");
  const btnDetailAddPrayer = document.getElementById("btnDetailAddPrayer");
  const btnDeleteSaint = document.getElementById("btnDeleteSaint");

  // ==================== 4. 코어 함수 정의 (Core Functions) ====================

  // 로컬 스토리지 데이터 불러오기
  function loadData() {
    const localSaints = localStorage.getItem("yeeun_saints");
    const localPrayers = localStorage.getItem("yeeun_prayers");
    const localTheme = localStorage.getItem("yeeun_theme");

    if (localSaints && localPrayers) {
      state.saints = JSON.parse(localSaints);
      state.prayers = JSON.parse(localPrayers);
    } else {
      // 초기 로딩 시 데이터가 없으면 편안한 데모용 데이터 세팅
      state.saints = [...defaultSaints];
      state.prayers = [...defaultPrayers];
      saveData();
    }

    state.theme = localTheme || "auto";
    applyTheme(state.theme);
  }

  // 로컬 스토리지 데이터 동기화
  function saveData() {
    localStorage.setItem("yeeun_saints", JSON.stringify(state.saints));
    localStorage.setItem("yeeun_prayers", JSON.stringify(state.prayers));
    updateHeaderSummary();
  }

  // 상단 헤더 요약 정보 카운터 동기화
  function updateHeaderSummary() {
    const prayingCount = state.prayers.filter(p => !p.isAnswered).length;
    const answeredCount = state.prayers.filter(p => p.isAnswered).length;
    headerSummary.textContent = `기도 중 ${prayingCount}건 • 응답 완료 ${answeredCount}건`;
  }

  // 테마 상태 적용
  function applyTheme(themeMode) {
    state.theme = themeMode;
    localStorage.setItem("yeeun_theme", themeMode);

    const isSystemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    let actualTheme = themeMode;

    if (themeMode === "auto") {
      actualTheme = isSystemDark ? "dark" : "light";
      themeDesc.textContent = `시스템 설정에 연동됩니다 (${isSystemDark ? "다크" : "라이트"} 모드 상태)`;
    } else {
      themeDesc.textContent = themeMode === "dark" ? "다크 모드가 강제 적용됩니다" : "라이트 모드가 강제 적용됩니다";
    }

    document.documentElement.setAttribute("data-theme", actualTheme);
    updateThemeIcon(actualTheme);
  }

  // 테마 아이콘 렌더링
  function updateThemeIcon(actualTheme) {
    if (actualTheme === "dark") {
      // 달 아이콘 그리기 (SVG)
      themeIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`;
    } else {
      // 해 아이콘 그리기 (SVG)
      themeIcon.innerHTML = `<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>`;
    }
  }

  // 토스트 메시지 생성
  function showToast(message) {
    const toastContainer = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;

    toastContainer.appendChild(toast);

    // 2.5초 후 돔에서 완전 삭제
    setTimeout(() => {
      toast.remove();
    }, 2500);
  }

  // GUID 생성 유틸리티
  function generateUUID() {
    return 'u-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now().toString(36);
  }

  // 날짜 변환 함수
  function formatDate(timestamp) {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
  }

  // ==================== 5. 스크롤 연동 One UI 헤더 효과 ====================
  window.addEventListener("scroll", () => {
    if (window.scrollY > 45) {
      oneUiHeader.classList.add("scrolled");
    } else {
      oneUiHeader.classList.remove("scrolled");
    }
  });

  // ==================== 6. 바텀 시트 열기/닫기 제어 ====================
  function openBottomSheet(overlay) {
    overlay.classList.add("open");
    document.body.style.overflow = "hidden"; // 배경 스크롤 차단
  }

  function closeBottomSheet(overlay) {
    overlay.classList.remove("open");
    document.body.style.overflow = ""; // 배경 스크롤 복구
  }

  // 오버레이 터치 시 닫기 (백드롭 클릭)
  [overlayAddSaint, overlayAddPrayer, overlaySaintDetail].forEach(overlay => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        closeBottomSheet(overlay);
      }
    });
  });

  // 닫기 버튼 이벤트 바인딩
  document.getElementById("btnCloseAddSaint").addEventListener("click", () => closeBottomSheet(overlayAddSaint));
  document.getElementById("btnCloseAddPrayer").addEventListener("click", () => closeBottomSheet(overlayAddPrayer));
  document.getElementById("btnCloseSaintDetail").addEventListener("click", () => closeBottomSheet(overlaySaintDetail));

  // ==================== 7. 네비게이션 탭 바 제어 ====================
  bottomNavItems.forEach(item => {
    item.addEventListener("click", () => {
      const targetTab = item.dataset.tab;
      
      // 하단 바 디자인 활성화
      bottomNavItems.forEach(btn => btn.classList.remove("active"));
      item.classList.add("active");

      // 화면 스위칭
      viewSaints.classList.remove("active");
      viewTimeline.classList.remove("active");
      viewSettings.classList.remove("active");

      if (targetTab === "saints") {
        viewSaints.classList.add("active");
        fabAdd.style.display = "flex";
        state.activeTab = "saints";
      } else if (targetTab === "timeline") {
        viewTimeline.classList.add("active");
        fabAdd.style.display = "flex";
        state.activeTab = "timeline";
        renderTimeline(); // 최신 데이터로 다시 그리기
      } else if (targetTab === "settings") {
        viewSettings.classList.add("active");
        fabAdd.style.display = "none"; // 설정창에서는 FAB 숨김
        state.activeTab = "settings";
      }

      // 페이지 이동 시 상단 스크롤 복구
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  // FAB 클릭 핸들러 (성도별이냐 타임라인이냐에 따라 모달 분기)
  fabAdd.addEventListener("click", () => {
    if (state.activeTab === "saints") {
      formAddSaint.reset();
      openBottomSheet(overlayAddSaint);
      document.getElementById("saintName").focus();
    } else if (state.activeTab === "timeline") {
      openAddPrayerForm();
    }
  });

  // 성도 추가 버튼
  document.getElementById("btnOpenAddSaint").addEventListener("click", () => {
    formAddSaint.reset();
    openBottomSheet(overlayAddSaint);
    document.getElementById("saintName").focus();
  });

  // 기도제목 추가 버튼
  document.getElementById("btnOpenAddPrayer").addEventListener("click", () => {
    openAddPrayerForm();
  });

  // 기도 추가 시 성도 셀렉트 필드를 세팅하고 모달 열기
  function openAddPrayerForm(preselectedSaintId = null) {
    formAddPrayer.reset();
    
    // 타겟 성도 드롭다운 셀렉트 정보 빌드
    prayerTargetSaint.innerHTML = '<option value="" disabled selected>성도를 선택해 주세요</option>';
    
    if (state.saints.length === 0) {
      showToast("먼저 성도님을 1명 이상 등록해 주세요.");
      openBottomSheet(overlayAddSaint);
      return;
    }

    state.saints.forEach(saint => {
      const option = document.createElement("option");
      option.value = saint.id;
      option.textContent = saint.name;
      if (preselectedSaintId && saint.id === preselectedSaintId) {
        option.selected = true;
      }
      prayerTargetSaint.appendChild(option);
    });

    // 상세 팝업에서 특정 성도 기도를 추가하는 경우라면, 셀렉트 선택을 숨겨서 UX 최적화 가능
    if (preselectedSaintId) {
      targetSaintSelectWrapper.style.display = "none";
      prayerTargetSaint.value = preselectedSaintId;
    } else {
      targetSaintSelectWrapper.style.display = "block";
    }

    openBottomSheet(overlayAddPrayer);
    document.getElementById("prayerContent").focus();
  }

  // ==================== 8. 성도별 보기 렌더링 & 제어 ====================
  function renderSaints() {
    saintsGrid.innerHTML = "";
    
    // 검색 필터
    const query = state.filters.search.trim().toLowerCase();
    const filteredSaints = state.saints.filter(saint => 
      saint.name.toLowerCase().includes(query)
    );

    if (filteredSaints.length === 0) {
      saintsGrid.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">👥</span>
          <p>${query ? '검색된 성도님이 없습니다.' : '등록된 성도님이 없습니다.<br>새로운 성도님을 등록해 보세요.'}</p>
        </div>
      `;
      return;
    }

    // 이름 오름차순 가나다 정렬
    filteredSaints.sort((a, b) => a.name.localeCompare(b.name, "ko"));

    filteredSaints.forEach(saint => {
      // 해당 성도의 기도 정보 개수 카운트
      const saintPrayers = state.prayers.filter(p => p.saintId === saint.id);
      const totalCount = saintPrayers.length;
      const prayingCount = saintPrayers.filter(p => !p.isAnswered).length;
      const answeredCount = totalCount - prayingCount;

      const card = document.createElement("div");
      card.className = "saint-card";
      card.dataset.id = saint.id;

      // 성도 카드의 첫 글자 이니셜
      const initial = saint.name.trim().charAt(0);

      card.innerHTML = `
        <div class="saint-card-header">
          <div class="saint-card-avatar">${initial}</div>
          ${saint.phone ? `<span class="saint-card-phone">${saint.phone}</span>` : ''}
        </div>
        <div>
          <h4 class="saint-card-name">${saint.name}</h4>
          <div class="saint-card-stats">
            <span class="saint-stat-pill praying">기도 ${prayingCount}</span>
            <span class="saint-stat-pill answered">응답 ${answeredCount}</span>
          </div>
        </div>
      `;

      // 카드 클릭 시 상세 바텀시트 오픈
      card.addEventListener("click", () => {
        openSaintDetail(saint.id);
      });

      saintsGrid.appendChild(card);
    });
  }

  // 성도 검색 제어
  searchSaintInput.addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    btnClearSearchSaint.style.display = e.target.value ? "flex" : "none";
    renderSaints();
  });

  btnClearSearchSaint.addEventListener("click", () => {
    searchSaintInput.value = "";
    state.filters.search = "";
    btnClearSearchSaint.style.display = "none";
    renderSaints();
  });

  // 성도 등록 액션 처리
  formAddSaint.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("saintName").value.trim();
    const phone = document.getElementById("saintPhone").value.trim();

    if (!name) return;

    // 성도 중복 검증 방지(동명이인 허용하되, ID 분리)
    const newSaint = {
      id: generateUUID(),
      name: name,
      phone: phone || null,
      createdAt: Date.now()
    };

    state.saints.push(newSaint);
    saveData();
    renderSaints();
    closeBottomSheet(overlayAddSaint);
    showToast(`${name} 성도님이 성공적으로 등록되었습니다.`);
  });

  // ==================== 9. 성도 상세 바텀 시트 정보 렌더링 ====================
  function openSaintDetail(saintId) {
    state.activeSaintId = saintId;
    renderSaintDetailContent();
    openBottomSheet(overlaySaintDetail);
  }

  function renderSaintDetailContent() {
    const saint = state.saints.find(s => s.id === state.activeSaintId);
    if (!saint) {
      closeBottomSheet(overlaySaintDetail);
      return;
    }

    detailSaintName.textContent = `${saint.name} 성도님`;

    const prayers = state.prayers.filter(p => p.saintId === saint.id);
    // 최신 순 정렬
    prayers.sort((a, b) => b.createdAt - a.createdAt);

    const total = prayers.length;
    const praying = prayers.filter(p => !p.isAnswered).length;
    const answered = total - praying;

    detailTotalCount.textContent = total;
    detailPrayingCount.textContent = praying;
    detailAnsweredCount.textContent = answered;

    saintPrayerList.innerHTML = "";

    if (total === 0) {
      saintPrayerList.innerHTML = `
        <div class="empty-state" style="padding: 30px 20px;">
          <span class="empty-icon">🙏</span>
          <p>등록된 기도제목이 없습니다.<br>새로운 기도제목을 추가해 보세요.</p>
        </div>
      `;
      return;
    }

    prayers.forEach(prayer => {
      const prayerItem = document.createElement("div");
      prayerItem.className = `detail-prayer-item ${prayer.isAnswered ? 'answered-state' : ''}`;
      
      const cat = categoryMap[prayer.category] || { name: "⛪ 예배/교회", class: "church" };

      prayerItem.innerHTML = `
        <div class="detail-prayer-top">
          <span class="cat-chip ${cat.class}">${cat.name}</span>
          
          <div class="prayer-item-actions">
            <!-- 상태 체크용 스위치 -->
            <div class="switch-wrapper">
              <span class="switch-label">${prayer.isAnswered ? '응답 완료' : '기도 중'}</span>
              <label class="switch">
                <input type="checkbox" class="toggle-response-detail" data-id="${prayer.id}" ${prayer.isAnswered ? 'checked' : ''}>
                <span class="slider"></span>
              </label>
            </div>
            
            <!-- 삭제 아이콘 버튼 -->
            <button class="action-icon-btn delete delete-prayer-btn" data-id="${prayer.id}" aria-label="기도제목 삭제">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
          </div>
        </div>
        
        <div class="detail-prayer-body">${prayer.content}</div>
        
        <div style="display:flex; justify-content: space-between; font-size: 11px; color: var(--color-text-secondary);">
          <span>등록: ${formatDate(prayer.createdAt)}</span>
          ${prayer.isAnswered ? `<span class="color-success">응답: ${formatDate(prayer.answeredAt)}</span>` : ''}
        </div>
      `;

      // 상세창 내부 토글 체인지 리스너
      const chk = prayerItem.querySelector(".toggle-response-detail");
      chk.addEventListener("change", (e) => {
        togglePrayerAnswerStatus(prayer.id, e.target.checked);
      });

      // 상세창 내부 기도 삭제 버튼 리스너
      const delBtn = prayerItem.querySelector(".delete-prayer-btn");
      delBtn.addEventListener("click", () => {
        if (confirm("이 기도제목을 삭제하시겠습니까?")) {
          deletePrayer(prayer.id);
        }
      });

      saintPrayerList.appendChild(prayerItem);
    });
  }

  // 상세 모달 내 성도 삭제 액션
  btnDeleteSaint.addEventListener("click", () => {
    const saint = state.saints.find(s => s.id === state.activeSaintId);
    if (!saint) return;

    if (confirm(`진짜로 ${saint.name} 성도님과 그에 등록된 모든 기도제목을 삭제하시겠습니까?`)) {
      // 1. 성도 삭제
      state.saints = state.saints.filter(s => s.id !== saint.id);
      // 2. 종속 기도제목 연쇄 삭제
      state.prayers = state.prayers.filter(p => p.saintId !== saint.id);
      
      saveData();
      renderSaints();
      closeBottomSheet(overlaySaintDetail);
      showToast(`${saint.name} 성도님의 데이터가 삭제되었습니다.`);
    }
  });

  // 상세 창 내부 "+ 기도 추가" 버튼 클릭 시
  btnDetailAddPrayer.addEventListener("click", () => {
    // 상세 바텀시트는 잠시 닫고 추가 바텀시트 오픈
    closeBottomSheet(overlaySaintDetail);
    
    // 0.2초 텀 주고 띄우기
    setTimeout(() => {
      openAddPrayerForm(state.activeSaintId);
    }, 200);
  });


  // ==================== 10. 전체 타임라인 뷰 렌더링 & 제어 ====================
  function renderTimeline() {
    timelineList.innerHTML = "";
    
    const query = state.filters.search.trim().toLowerCase();
    const statusFilter = state.filters.status;
    const categoryFilter = state.filters.category;

    // 조건에 부합하는 필터링
    let filteredPrayers = state.prayers.filter(prayer => {
      const saint = state.saints.find(s => s.id === prayer.saintId);
      const saintName = saint ? saint.name.toLowerCase() : "";
      const content = prayer.content.toLowerCase();
      
      // 1. 검색어 검증 (이름 또는 내용)
      const matchesSearch = saintName.includes(query) || content.includes(query);
      
      // 2. 상태 필터
      let matchesStatus = true;
      if (statusFilter === "praying") matchesStatus = !prayer.isAnswered;
      if (statusFilter === "answered") matchesStatus = prayer.isAnswered;

      // 3. 카테고리 필터
      let matchesCategory = true;
      if (categoryFilter !== "all") matchesCategory = prayer.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });

    // 최신 등록 날짜 순으로 정렬
    filteredPrayers.sort((a, b) => b.createdAt - a.createdAt);

    if (filteredPrayers.length === 0) {
      timelineList.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">📝</span>
          <p>필터 조건에 부합하는 기도제목이 없습니다.</p>
        </div>
      `;
      return;
    }

    filteredPrayers.forEach(prayer => {
      const saint = state.saints.find(s => s.id === prayer.saintId);
      const saintName = saint ? saint.name : "미등록 성도";
      const initial = saintName.charAt(0);

      const card = document.createElement("div");
      card.className = `prayer-card ${prayer.isAnswered ? 'answered-state' : ''}`;
      
      const cat = categoryMap[prayer.category] || { name: "⛪ 예배/교회", class: "church" };

      card.innerHTML = `
        <div class="prayer-card-header">
          <div class="prayer-user-info">
            <div class="prayer-avatar-mark">${initial}</div>
            <div>
              <span class="prayer-user-name">${saintName}</span>
              <div class="prayer-date">${formatDate(prayer.createdAt)}</div>
            </div>
          </div>
          
          <div class="prayer-item-actions">
            <!-- 삼성 원 UI 토글 switch -->
            <div class="switch-wrapper">
              <span class="switch-label">${prayer.isAnswered ? '응답 완료' : '기도 중'}</span>
              <label class="switch">
                <input type="checkbox" class="toggle-response" data-id="${prayer.id}" ${prayer.isAnswered ? 'checked' : ''}>
                <span class="slider"></span>
              </label>
            </div>
            
            <button class="action-icon-btn delete delete-prayer-btn" data-id="${prayer.id}" aria-label="기도제목 삭제">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
          </div>
        </div>

        <div class="prayer-card-body">${prayer.content}</div>

        <div class="prayer-card-footer">
          <span class="cat-chip ${cat.class}">${cat.name}</span>
          ${prayer.isAnswered ? `<span style="font-size: 11px; color: var(--color-success); font-weight:700;">응답 완료일: ${formatDate(prayer.answeredAt)}</span>` : ''}
        </div>
      `;

      // 토글 스위치 이벤트 핸들러
      const toggle = card.querySelector(".toggle-response");
      toggle.addEventListener("change", (e) => {
        togglePrayerAnswerStatus(prayer.id, e.target.checked);
      });

      // 피드 내 삭제 단추 이벤트
      const delBtn = card.querySelector(".delete-prayer-btn");
      delBtn.addEventListener("click", () => {
        if (confirm("이 기도제목을 영구 삭제하시겠습니까?")) {
          deletePrayer(prayer.id);
        }
      });

      timelineList.appendChild(card);
    });
  }

  // 타임라인 검색 제어
  searchTimelineInput.addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    btnClearSearchTimeline.style.display = e.target.value ? "flex" : "none";
    renderTimeline();
  });

  btnClearSearchTimeline.addEventListener("click", () => {
    searchTimelineInput.value = "";
    state.filters.search = "";
    btnClearSearchTimeline.style.display = "none";
    renderTimeline();
  });

  // 타임라인 - 기도 중/응답 완료 필터 클릭
  filterPillsStatus.forEach(pill => {
    pill.addEventListener("click", () => {
      filterPillsStatus.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      state.filters.status = pill.dataset.status;
      renderTimeline();
    });
  });

  // 타임라인 - 카테고리 필터 클릭
  filterPillsCategory.forEach(pill => {
    pill.addEventListener("click", () => {
      filterPillsCategory.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      state.filters.category = pill.dataset.category;
      renderTimeline();
    });
  });

  // ==================== 11. 기도 제목 상태 전환 및 제어 로직 ====================
  
  // 기도 응답 상태 전환 (토글 작동)
  function togglePrayerAnswerStatus(prayerId, isChecked) {
    const prayer = state.prayers.find(p => p.id === prayerId);
    if (!prayer) return;

    prayer.isAnswered = isChecked;
    prayer.answeredAt = isChecked ? Date.now() : null;

    saveData();
    
    // 현재 열린 창에 맞춰 실시간 리렌더링 수행
    if (state.activeTab === "saints") {
      renderSaints();
      if (state.activeSaintId) {
        renderSaintDetailContent();
      }
    } else if (state.activeTab === "timeline") {
      renderTimeline();
    }

    if (isChecked) {
      showToast("✨ 기도 응답을 축하합니다! 하나님께 영광을 돌립니다.");
    } else {
      showToast("🙏 기도 중 상태로 복원되었습니다.");
    }
  }

  // 기도제목 완전 삭제
  function deletePrayer(prayerId) {
    state.prayers = state.prayers.filter(p => p.id !== prayerId);
    saveData();

    if (state.activeTab === "saints") {
      renderSaints();
      if (state.activeSaintId) {
        renderSaintDetailContent();
      }
    } else if (state.activeTab === "timeline") {
      renderTimeline();
    }
    showToast("기도제목이 삭제되었습니다.");
  }

  // 기도제목 등록 폼 액션 처리
  formAddPrayer.addEventListener("submit", (e) => {
    e.preventDefault();
    const saintId = prayerTargetSaint.value;
    const content = document.getElementById("prayerContent").value.trim();
    const category = document.querySelector('input[name="prayerCategory"]:checked').value;

    if (!saintId || !content || !category) return;

    const newPrayer = {
      id: generateUUID(),
      saintId: saintId,
      content: content,
      category: category,
      isAnswered: false,
      createdAt: Date.now(),
      answeredAt: null
    };

    state.prayers.push(newPrayer);
    saveData();
    
    // 리렌더링
    renderSaints();
    renderTimeline();

    closeBottomSheet(overlayAddPrayer);
    showToast("새로운 기도제목이 수첩에 추가되었습니다.");

    // 만약 특정 인물 상세 화면에서 유도된 뒤라면 상세 화면을 복구 렌더링
    if (state.activeSaintId && state.activeSaintId === saintId) {
      setTimeout(() => {
        openSaintDetail(state.activeSaintId);
      }, 250);
    }
  });


  // ==================== 12. 설정 페이지 제어 (다크모드 & JSON 백업/이전) ====================

  // 다크모드 수동 조작
  btnToggleTheme.addEventListener("click", () => {
    let nextTheme = "light";
    if (state.theme === "auto") {
      // 시스템 설정 감지 후 역순
      const isSystemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      nextTheme = isSystemDark ? "light" : "dark";
    } else if (state.theme === "light") {
      nextTheme = "dark";
    } else {
      nextTheme = "auto";
    }
    
    applyTheme(nextTheme);
    showToast(`테마가 변경되었습니다.`);
  });

  // 시스템 테마가 실시간 변경될 때의 반응형 처리
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (state.theme === "auto") {
      applyTheme("auto");
    }
  });

  // 전체 데이터 완전 백업 (JSON Export)
  btnExportData.addEventListener("click", () => {
    const dataStr = JSON.stringify({
      saints: state.saints,
      prayers: state.prayers,
      exportedAt: Date.now(),
      app: "YeeunChurchPrayerBook"
    }, null, 2);

    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    // 임시 링크를 빌드하여 다운로드 기능 작동
    const a = document.createElement("a");
    const today = new Date();
    const dateStr = `${today.getFullYear()}${(today.getMonth()+1).toString().padStart(2, '0')}${today.getDate().toString().padStart(2, '0')}`;
    
    a.href = url;
    a.download = `예은교회_기도수첩_백업_${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast("💾 백업 파일(.json)이 정상적으로 내려받아졌습니다.");
  });

  // 전체 데이터 가져오기 (JSON Import)
  importFile.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
      try {
        const importedData = JSON.parse(evt.target.result);
        
        // 간단한 유효성 스키마 검증
        if (
          Array.isArray(importedData.saints) &&
          Array.isArray(importedData.prayers)
        ) {
          if (confirm("가져온 백업 파일로 덮어쓰시겠습니까? 기존 데이터는 완전히 대체됩니다.")) {
            state.saints = importedData.saints;
            state.prayers = importedData.prayers;
            saveData();
            
            // 모든 뷰 갱신
            renderSaints();
            renderTimeline();
            
            showToast("✨ 백업 데이터를 성공적으로 복구했습니다!");
          }
        } else {
          showToast("❌ 올바른 기도수첩 백업 양식 파일이 아닙니다.");
        }
      } catch (err) {
        showToast("❌ 파일을 파싱하는 데 실패했습니다. 파일이 깨졌는지 확인해 주세요.");
      }
      // 파일 인풋 청소 (동일 파일 연속 트리거 가능하도록)
      importFile.value = "";
    };
    reader.readAsText(file);
  });

  // 완전 공장 초기화
  btnClearData.addEventListener("click", () => {
    if (confirm("정말로 기기 내의 모든 데이터를 삭제하시겠습니까?\n이 작업은 절대 복구할 수 없으며 초기 데모 데이터로 대체됩니다.")) {
      localStorage.removeItem("yeeun_saints");
      localStorage.removeItem("yeeun_prayers");
      state.saints = [...defaultSaints];
      state.prayers = [...defaultPrayers];
      saveData();
      
      // 뷰 갱신
      renderSaints();
      renderTimeline();
      
      showToast("🗑️ 모든 데이터가 성공적으로 초기화되었습니다.");
    }
  });


  // ==================== 13. 앱 실행 초기 구동 (Bootstrap) ====================
  loadData();
  renderSaints();
});
