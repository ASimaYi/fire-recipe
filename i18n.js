/* =========================================================
   FIRERECIPE — I18N & LOSSLESS VIETNAMESE AUTO-TRANSLATION (v24)
   - Instant English <-> Vietnamese UI strings
   - Local culinary dictionary (works 100% offline!)
   - Free no-key Google Translate (gtx) + MyMemory fallback with
     persistent localStorage caching so each phrase is fetched once.
   ========================================================= */
(function () {
  const VI_CACHE_KEY = "fireRecipe_viCache_v1";
  let viCache = {};
  try {
    viCache = JSON.parse(localStorage.getItem(VI_CACHE_KEY) || "{}") || {};
  } catch (_) {
    viCache = {};
  }

  let cacheSaveTimer = null;
  function scheduleCacheSave() {
    clearTimeout(cacheSaveTimer);
    cacheSaveTimer = setTimeout(() => {
      try {
        // Cap cache at ~2500 entries so localStorage stays tiny & fast
        const keys = Object.keys(viCache);
        if (keys.length > 2500) {
          keys.slice(0, keys.length - 2500).forEach((k) => delete viCache[k]);
        }
        localStorage.setItem(VI_CACHE_KEY, JSON.stringify(viCache));
      } catch (_) {}
    }, 500);
  }

  const UI_STRINGS = {
    en: {
      brandTitle: "FireRecipe",
      brandSlogan: "Ignite Every Dish.\nMaster Every Step.",
      exploreTab: "Explore",
      searchPlaceholder: "Search dishes, ingredients, or tags...",
      mobileSearchPlaceholder: "Search dishes, ingredients...",
      cookBtn: "Cook",
      newBtn: "New",
      wikiBtn: "Wiki",
      wikiTitle: "Cookbook Libraries Wiki",
      wikiSearchPlaceholder: "Search any dish, ingredient, steak, pho, pasta, country...",
      surpriseMe: "Surprise Me",
      gallery: "Gallery",
      compact: "Compact",
      list: "List",
      settingsTitle: "Kitchen Settings",
      settingsSubtitle: "Appearance, language, card layout, assistant, and export",
      accountTitle: "Account & Cloud Sync",
      signInCreate: "Sign In / Create Account",
      appearanceTitle: "Appearance & Theme",
      languageTitle: "Language",
      languageHint: "Switch UI and auto-translate English cookbook dishes to Vietnamese.",
      themeAuto: "Auto",
      themeLight: "Light",
      themeDark: "Dark",
      cardsDisplayTitle: "Card Display",
      atmosphereTitle: "Cozy Atmosphere & Cards",
      ambientFireLabel: "Cozy Hearth Fire Background",
      ambientFireDesc: "Calm, low-opacity glowing fire behind glass surfaces",
      cardNutriLabel: "Show Nutrition Table on Cards",
      cardNutriDesc: "Display kcal, protein, fat, carbs & sugar per serving",
      cardIngLabel: "Show Scaled Ingredients Preview",
      cardIngDesc: "Preview top metric ingredients live when adjusting servings (Gallery view)",
      feedTab: "Feed",
      communityTab: "Community",
      wikiTab: "Wiki",
      assistantTitle: "Cooking Assistant Convenience",
      wakeLockLabel: "Keep Screen Awake",
      wakeLockDesc: "Prevent screen from dimming while cooking",
      autoReadLabel: "Auto Read-Aloud Steps",
      autoReadDesc: "Speak each step automatically in Guiding Cook Mode",
      timerSoundLabel: "Timer Chime Sound",
      timerSoundDesc: "Play loud repeating alarm when a timer finishes",
      helpTitle: "Help & Tips",
      replayTour: "Replay Quick Tour",
      exportTitle: "Cookbook Export & Backup",
      exportPdf: "Export PDF",
      exportJson: "Export (.json)",
      importJson: "Import Backup (.json)",
      restoreStarters: "Restore Starters",
      newest: "Latest",
      latest: "Latest",
      oldest: "Oldest",
      mostLiked: "Most Liked",
      commSearchPlaceholder: "Search community dishes or contributors...",
      refresh: "Refresh",
      loadMore: "Load More Dishes",
      saveToCookbook: "Save to My Cookbook",
      saveShort: "Save",
      shareToCommunity: "Share to Community",
      updateOnCommunity: "Update on Community",
      sharePng: "Share PNG",
      editRecipe: "Edit Recipe",
      delete: "Delete",
      report: "Report",
      startCooking: "Start Cooking Assistant",
      ingredients: "Ingredients",
      steps: "Cooking Steps",
      prepTime: "Prep Time",
      cookTime: "Cook Time",
      totalTime: "Total Time",
      servings: "Servings",
      servingSingular: "serving",
      servingPlural: "servings",
      timers: "timers",
      timer: "timer",
      dishes: "dishes",
      dish: "dish",
      savedTag: "Saved",
      communityTag: "Community",
      globalTag: "Global Library",
      noSavedTryThese: "No saved match — try Community or Global Library:",
      addToNew: "+ Add",
      searchingWorld: "Searching recipes...",
      dockDishes: "Dishes",
      dockFavorites: "Favorites",
      dockCommunity: "Community",
      dockCook: "Cook",
      dockSearch: "Search",
      dockNew: "New",
      back: "Back",
      skip: "Skip",
      next: "Next",
      getStarted: "Get Started",
      alarmKicker: "Timer Finished!",
      alarmHeading: "Check Your Dish",
      snooze2m: "+2m Snooze",
      stopAlarm: "Stop Alarm",
      emptyTitle: "No matching dishes found",
      emptyDesc: "Try clearing your search filter or choosing another category.",
      showAllDishes: "Show All Dishes",
      ytSearchPlaceholder: "Search YouTube or paste URL...",
      ytPlay: "Play",
      ytSearch: "Search"
    },
    vi: {
      brandTitle: "Công Thức Cháy Bỏng",
      brandSlogan: "Đốt cháy mọi món ăn.\nThành thạo mọi công thức.",
      exploreTab: "Khám phá",
      searchPlaceholder: "Tìm món ăn, nguyên liệu hoặc thẻ...",
      mobileSearchPlaceholder: "Tìm món ăn, nguyên liệu...",
      cookBtn: "Nấu ăn",
      newBtn: "Mới",
      wikiBtn: "Kho món",
      wikiTitle: "Bách khoa Thư viện Món ăn",
      wikiSearchPlaceholder: "Tìm món ăn, nguyên liệu, bít tết, phở, mì Ý, quốc gia...",
      surpriseMe: "Gợi ý ngẫu nhiên",
      gallery: "Ảnh lớn",
      compact: "Thu gọn",
      list: "Danh sách",
      settingsTitle: "Cài đặt Bếp",
      settingsSubtitle: "Giao diện, ngôn ngữ, bố cục, trợ lý nấu & sao lưu",
      accountTitle: "Tài khoản & Đồng bộ Đám mây",
      signInCreate: "Đăng nhập / Tạo tài khoản",
      appearanceTitle: "Giao diện & Chủ đề",
      languageTitle: "Ngôn ngữ",
      languageHint: "Chuyển giao diện và tự động dịch các món ăn tiếng Anh sang tiếng Việt.",
      themeAuto: "Tự động",
      themeLight: "Sáng",
      themeDark: "Tối",
      cardsDisplayTitle: "Hiển thị thẻ món",
      atmosphereTitle: "Không gian Ấm cúng & Thẻ món",
      ambientFireLabel: "Nền lửa bếp ấm áp",
      ambientFireDesc: "Ánh lửa nhẹ nhàng, dịu mắt phía sau lớp kính",
      cardNutriLabel: "Hiện bảng dinh dưỡng trên thẻ",
      cardNutriDesc: "Hiển thị kcal, đạm, béo, tinh bột & đường mỗi khẩu phần",
      cardIngLabel: "Hiện xem trước nguyên liệu",
      cardIngDesc: "Tự động quy đổi khối lượng khi chỉnh khẩu phần (chế độ Ảnh lớn)",
      feedTab: "Bảng tin",
      communityTab: "Cộng đồng",
      wikiTab: "Wiki",
      assistantTitle: "Tiện ích Trợ lý Nấu ăn",
      wakeLockLabel: "Giữ màn hình luôn sáng",
      wakeLockDesc: "Ngăn màn hình tự tắt trong khi nấu",
      autoReadLabel: "Tự động đọc các bước",
      autoReadDesc: "Đọc to từng bước trong chế độ Hướng dẫn nấu",
      timerSoundLabel: "Âm chuông hẹn giờ",
      timerSoundDesc: "Đổ chuông lớn liên tục khi hết giờ nấu",
      helpTitle: "Hướng dẫn & Mẹo hay",
      replayTour: "Xem lại Hướng dẫn nhanh",
      exportTitle: "Xuất sách nấu ăn & Sao lưu",
      exportPdf: "Xuất PDF",
      exportJson: "Xuất (.json)",
      importJson: "Nhập bản sao lưu (.json)",
      restoreStarters: "Khôi phục món mẫu",
      newest: "Mới nhất",
      latest: "Mới nhất",
      oldest: "Cũ nhất",
      mostLiked: "Yêu thích nhất",
      commSearchPlaceholder: "Tìm món cộng đồng hoặc người đóng góp...",
      refresh: "Làm mới",
      loadMore: "Xem thêm món",
      saveToCookbook: "Lưu vào Sổ tay",
      saveShort: "Lưu",
      shareToCommunity: "Chia sẻ lên Cộng đồng",
      updateOnCommunity: "Cập nhật trên Cộng đồng",
      sharePng: "Chia sẻ ảnh PNG",
      editRecipe: "Sửa công thức",
      delete: "Xóa",
      report: "Báo cáo",
      startCooking: "Bắt đầu Trợ lý Nấu ăn",
      ingredients: "Nguyên liệu",
      steps: "Các bước nấu",
      prepTime: "Chuẩn bị",
      cookTime: "Nấu",
      totalTime: "Tổng cộng",
      servings: "Khẩu phần",
      servingSingular: "phần",
      servingPlural: "phần",
      timers: "hẹn giờ",
      timer: "hẹn giờ",
      dishes: "món",
      dish: "món",
      savedTag: "Đã lưu",
      communityTag: "Cộng đồng",
      globalTag: "Thư viện Thế giới",
      noSavedTryThese: "Chưa có trong sổ tay — gợi ý từ Cộng đồng & Thư viện:",
      addToNew: "+ Thêm",
      searchingWorld: "Đang tìm công thức...",
      dockDishes: "Món ăn",
      dockFavorites: "Yêu thích",
      dockCommunity: "Cộng đồng",
      dockCook: "Nấu ăn",
      dockSearch: "Tìm",
      dockNew: "Mới",
      back: "Quay lại",
      skip: "Bỏ qua",
      next: "Tiếp",
      getStarted: "Bắt đầu",
      alarmKicker: "Hết giờ rồi!",
      alarmHeading: "Kiểm tra món ăn",
      snooze2m: "+2 phút",
      stopAlarm: "Tắt chuông",
      emptyTitle: "Không tìm thấy món phù hợp",
      emptyDesc: "Hãy thử xóa từ khóa tìm kiếm hoặc chọn danh mục khác.",
      showAllDishes: "Hiện tất cả món",
      ytSearchPlaceholder: "Tìm YouTube hoặc dán link...",
      ytPlay: "Phát",
      ytSearch: "Tìm"
    }
  };

  const CATEGORY_VI = {
    All: "Tất cả món",
    "All Dishes": "Tất cả món",
    Favorites: "Yêu thích",
    Community: "Cộng đồng",
    Breakfast: "Bữa sáng",
    Lunch: "Bữa trưa",
    Dinner: "Bữa tối",
    Dessert: "Tráng miệng",
    Drinks: "Đồ uống",
    Quick: "Nhanh (< 30p)",
    "Quick (< 30m)": "Nhanh (< 30p)",
    Dish: "Món ăn",
    Seafood: "Hải sản",
    Vegetarian: "Chay",
    Spicy: "Cay",
    Sweet: "Ngọt",
    Thai: "Món Thái",
    Vietnamese: "Món Việt",
    Korean: "Món Hàn",
    Chinese: "Món Trung",
    Japanese: "Món Nhật",
    Italian: "Món Ý",
    French: "Món Pháp"
  };

  // Built-in instant offline Vietnamese dictionary for starter dishes & common terms
  const CULINARY_VI_DICT = {
    "Creamy Garlic Tuscan Salmon": "Cá Hồi Sốt Kem Tỏi Kiểu Ý",
    "Fluffy Brown-Butter Buttermilk Pancakes": "Bánh Kếp Bơ Nâu Mềm Xốp",
    "Warm Cast-Iron Skillet Chocolate Chip Cookie": "Bánh Quy Sô-cô-la Chảo Gang Nóng",
    "Pan-seared crispy salmon fillets nestled in a velvety sun-dried tomato, roasted garlic, and baby spinach cream sauce.":
      "Phi lê cá hồi áp chảo giòn da hòa quyện sốt kem tỏi thơm béo, cà chua sấy và rau chân vịt non.",
    "Cloud-soft weekend pancakes infused with nutty browned butter, vanilla bean aroma, and crisp golden edges.":
      "Bánh kếp cuối tuần mềm xốp như mây với bơ nâu thơm lừng, vani dịu nhẹ và viền vàng giòn.",
    "Crisp caramelized edges with a gooey, molten dark-chocolate center—baked in one skillet and topped with flaky sea salt.":
      "Viền bánh caramel giòn rụm, nhân sô-cô-la đen tan chảy bên trong — nướng gọn bằng một chảo gang, rắc muối biển.",
    "fresh salmon fillets (pat dry)": "phi lê cá hồi tươi (thấm khô)",
    "extra-virgin olive oil": "dầu ô-liu nguyên chất",
    "unsalted butter": "bơ lạt",
    "fresh garlic, finely minced": "tỏi tươi băm nhuyễn",
    "sun-dried tomatoes, sliced": "cà chua sấy thái lát",
    "heavy whipping cream": "kem tươi whipping cream",
    "fresh baby spinach": "rau chân vịt non tươi",
    "freshly grated Parmesan cheese": "phô mai Parmesan bào tươi",
    "fine sea salt & cracked black pepper": "muối biển mịn & tiêu đen xay",
    "all-purpose wheat flour": "bột mì đa dụng",
    "granulated sugar": "đường cát trắng",
    "granulated white sugar": "đường cát trắng",
    "dark brown sugar": "đường nâu đậm",
    "baking powder": "bột nở",
    "chicken breast": "ức gà",
    "chicken thigh": "đùi gà",
    "beef steak": "thịt bò bít tết",
    "ground beef": "thịt bò băm",
    "salmon fillet": "phi lê cá hồi",
    "shrimp / prawns": "tôm tươi",
    "salt": "muối",
    "black pepper": "tiêu đen",
    "garlic": "tỏi",
    "onion": "hành tây",
    "olive oil": "dầu ô-liu",
    "soy sauce": "nước tương",
    "fish sauce": "nước mắm",
    "sesame oil": "dầu mè",
    "sugar": "đường",
    "flour": "bột mì",
    "milk": "sữa tươi",
    "egg": "trứng gà",
    "eggs": "trứng gà"
  };

  const pendingTexts = new Set();
  const inFlightTexts = new Set();
  let batchTimer = null;
  let onTranslatedCallback = null;
  let currentLang = "en";

  function t(key, fallback = "") {
    const dict = UI_STRINGS[currentLang] || UI_STRINGS.en;
    return dict[key] || UI_STRINGS.en[key] || fallback || key;
  }

  function translateCategory(label) {
    if (currentLang !== "vi") return label;
    return CATEGORY_VI[label] || viCache[label] || label;
  }

  function lookupSyncVi(text) {
    const raw = String(text || "").trim();
    if (!raw || currentLang !== "vi") return raw;
    if (CULINARY_VI_DICT[raw]) return CULINARY_VI_DICT[raw];
    const lower = raw.toLowerCase();
    if (CULINARY_VI_DICT[lower]) return CULINARY_VI_DICT[lower];
    if (CATEGORY_VI[raw]) return CATEGORY_VI[raw];
    if (viCache[raw]) return viCache[raw];
    // Queue for free background translation if text looks mostly Latin/English
    if (/[a-zA-Z]{2,}/.test(raw) && !pendingTexts.has(raw) && !inFlightTexts.has(raw)) {
      pendingTexts.add(raw);
      scheduleBatchTranslate();
    }
    return raw;
  }

  async function fetchFreeTranslateEnToVi(text) {
    // Primary: Google Translate free gtx endpoint (no key, CORS-friendly)
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(text)}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.[0])) {
          const out = data[0].map((seg) => seg[0] || "").join("").trim();
          if (out) return out;
        }
      }
    } catch (_) {}

    // Fallback: MyMemory free public API
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 480))}&langpair=en|vi`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const out = data?.responseData?.translatedText;
        if (out && typeof out === "string" && !out.includes("MYMEMORY WARNING")) {
          return out.trim();
        }
      }
    } catch (_) {}

    return null;
  }

  function scheduleBatchTranslate() {
    clearTimeout(batchTimer);
    batchTimer = setTimeout(flushBatchTranslate, 220);
  }

  async function flushBatchTranslate() {
    if (pendingTexts.size === 0 || currentLang !== "vi") return;
    // Process up to 8 phrases at a time to stay super light on network & CPU
    const batch = Array.from(pendingTexts).slice(0, 8);
    batch.forEach((s) => {
      pendingTexts.delete(s);
      inFlightTexts.add(s);
    });

    let anyUpdated = false;
    await Promise.all(
      batch.map(async (phrase) => {
        try {
          const translated = await fetchFreeTranslateEnToVi(phrase);
          if (translated && translated !== phrase) {
            viCache[phrase] = translated;
            anyUpdated = true;
          } else {
            // Remember failed/identical phrases in session so we don't spam API
            viCache[phrase] = phrase;
          }
        } finally {
          inFlightTexts.delete(phrase);
        }
      })
    );

    if (anyUpdated) {
      scheduleCacheSave();
      if (typeof onTranslatedCallback === "function") {
        onTranslatedCallback();
      }
    }
    if (pendingTexts.size > 0 && currentLang === "vi") {
      scheduleBatchTranslate();
    }
  }

  function applyStaticDomTranslations(lang) {
    currentLang = lang === "vi" ? "vi" : "en";
    document.documentElement.setAttribute("lang", currentLang);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      const val = t(key);
      if (val) el.textContent = val;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      const val = t(key);
      if (val) el.setAttribute("placeholder", val);
    });
    document.querySelectorAll("[data-lang-choice]").forEach((btn) => {
      const active = btn.dataset.langChoice === currentLang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  window.FireRecipeI18n = {
    getLang: () => currentLang,
    setOnTranslated: (cb) => {
      onTranslatedCallback = cb;
    },
    t,
    translateCategory,
    tr: lookupSyncVi,
    applyStaticDomTranslations,
    isTranslating: () => pendingTexts.size > 0 || inFlightTexts.size > 0
  };
})();
