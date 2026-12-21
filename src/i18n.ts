import type {
  BuiltinMealCategory,
  DayOfWeek,
  MenuCategory,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from './types';

export type Language = 'ar' | 'fr' | 'en';

export interface Translations {
  dir: 'rtl' | 'ltr';
  htmlTitle: string;
  currency: string;
  nav: {
    menu: string;
    orders: string;
    about: string;
    admin: string;
    account: string;
    cart: string;
    signIn: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    welcome: string;
    guestDefault: string;
    exploreCta: string;
    signInCta: string;
    signingIn: string;
    loginNotice: string;
    popupClosedError: string;
    genericAuthError: string;
    altImage: string;
    guarantees: { title: string; desc: string }[];
    previewTitle: string;
    previewSubtitle: string;
    customerLoginBtn: string;
    signInToOrder: string;
    minutesUnit: string;
    openAdminCta: string;
  };
  menu: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategory: string;
    emptyTitle: string;
    emptyDesc: string;
    showAllBtn: string;
    unavailable: string;
    outOfStock: string;
    addToCart: string;
    caloriesUnit: string;
    minutesUnit: string;
  };
  cart: {
    confirmedTitle: string;
    drawerTitle: string;
    closeAria: string;
    orderReceived: string;
    orderReceivedDesc: string;
    whatsappSendBtn: string;
    whatsappSendDesc: string;
    copySummaryBtn: string;
    copiedSummary: string;
    trackOrder: string;
    backToMenu: string;
    emptyTitle: string;
    emptyDesc: string;
    perMeal: string;
    deliveryMethodTitle: string;
    deliveryOption: string;
    pickupOption: string;
    pickupAddressValue: string;
    fullName: string;
    phone: string;
    address: string;
    addressPlaceholder: string;
    notes: string;
    notesPlaceholder: string;
    paymentMethodTitle: string;
    cashTitle: string;
    cashDesc: string;
    electronicTitle: string;
    electronicDesc: string;
    cardHolder: string;
    cardHolderPlaceholder: string;
    cardLast4: string;
    subtotal: string;
    deliveryFee: string;
    total: string;
    submitting: string;
    payElectronicBtn: string;
    confirmCashBtn: string;
    errors: {
      emptyCart: string;
      missingName: string;
      invalidPhone: string;
      missingAddress: string;
      invalidCard: string;
      genericSubmit: string;
    };
  };
  ordersView: {
    title: string;
    subtitle: string;
    newOrderBtn: string;
    emptyTitle: string;
    emptyDesc: string;
    browseMenuBtn: string;
    addressPrefix: string;
    notesPrefix: string;
    totalPrefix: string;
    cancelling: string;
    cancelOrder: string;
    sendWhatsappBtn: string;
    accountTitle: string;
    signOut: string;
    nameLabel: string;
    phoneLabel: string;
    defaultAddressLabel: string;
    addressPlaceholder: string;
    profileSaved: string;
    profileError: string;
    saving: string;
    saveChanges: string;
  };
  about: {
    kicker: string;
    title: string;
    p1: string;
    p2: string;
    hoursLabel: string;
    hoursValue: string;
    statusOpenNow: string;
    statusClosedNow: string;
    statusTempClosed: string;
    dailyPrefix: string;
    closedDay: string;
    paymentLabel: string;
    paymentValue: string;
    directLabel: string;
    directValue: string;
  };
  admin: {
    panelTitle: string;
    tabNotifications: string;
    tabOrders: string;
    tabMeals: string;
    tabHours: string;
    previewStorefront: string;
    signOut: string;
    kpiRevenue: string;
    kpiActiveOrders: string;
    kpiUnreadAlerts: string;
    kpiAvailableMeals: string;
    notifTitle: string;
    notifSubtitle: string;
    markAllRead: string;
    noNotifTitle: string;
    noNotifDesc: string;
    statusRead: string;
    statusNew: string;
    customerPrefix: string;
    viewOrderBtn: string;
    markReadBtn: string;
    ordersTitle: string;
    ordersSubtitle: string;
    filterAll: string;
    noFilteredOrders: string;
    statusLabel: string;
    addressLabel: string;
    notesLabel: string;
    startPreparing: string;
    markReady: string;
    markDelivered: string;
    confirmCashPaid: string;
    confirmElectronicPaid: string;
    cancelOrder: string;
    mealsTitle: string;
    mealsSubtitle: string;
    searchMealsPlaceholder: string;
    restoreDefaults: string;
    restoring: string;
    addMealBtn: string;
    noMealsTitle: string;
    addFirstMeal: string;
    loadReadyMenu: string;
    colMeal: string;
    colCategory: string;
    colPrice: string;
    colStatus: string;
    colActions: string;
    availableToggleOn: string;
    availableToggleOff: string;
    confirmDelete: string;
    deleting: string;
    cancelBtn: string;
    modalEditTitle: string;
    modalAddTitle: string;
    fieldName: string;
    fieldDesc: string;
    fieldCategory: string;
    fieldPrice: string;
    fieldPrep: string;
    fieldCalories: string;
    fieldImage: string;
    fieldAvailable: string;
    fieldFeatured: string;
    savingBtn: string;
    saveEditsBtn: string;
    createMealBtn: string;
    imageModePreset: string;
    imageModeUpload: string;
    imageModeUrl: string;
    uploadPhotoBtn: string;
    uploadPhotoHint: string;
    imageUrlPlaceholder: string;
    imagePreviewLabel: string;
    imageProcessing: string;
    imageTooLarge: string;
    imageInvalidFile: string;
    addCategoryBtn: string;
    categoriesSectionTitle: string;
    categoryModalTitle: string;
    categoryNameLabel: string;
    categoryNamePlaceholder: string;
    categoryNameFrLabel: string;
    categoryNameEnLabel: string;
    createCategoryBtn: string;
    customCategoryBadge: string;
    deleteCategoryAria: string;
    categoryInUseError: string;
    categoryNameError: string;
    hoursTitle: string;
    hoursSubtitle: string;
    hoursStatusLabel: string;
    hoursOpenMode: string;
    hoursTempClosedMode: string;
    hoursQuickApplyTitle: string;
    hoursApplyAllBtn: string;
    hoursDayCol: string;
    hoursStatusCol: string;
    hoursOpenCol: string;
    hoursCloseCol: string;
    hoursDayOpen: string;
    hoursDayClosed: string;
    hoursNoteLabel: string;
    hoursNotePlaceholder: string;
    hoursSaveBtn: string;
    hoursSavedSuccess: string;
    hoursResetDefault: string;
    hoursSaveError: string;
    hoursInvalidTime: string;
    editHoursBtn: string;
    currentHoursPrefix: string;
    whatsappPhoneLabel: string;
    whatsappPhonePlaceholder: string;
    whatsappPhoneHint: string;
    whatsappInvalidPhone: string;
    whatsappCustomerBtn: string;
    soundOn: string;
    soundOff: string;
    whatsappMissingBanner: string;
    whatsappConfigureBtn: string;
    errors: {
      nameMin: string;
      descMin: string;
      priceRange: string;
      prepRange: string;
      caloriesRange: string;
      saveFailed: string;
    };
  };
  toast: {
    openDashboard: string;
    newOrderTitlePrefix: string;
    stopSound: string;
    dismiss: string;
    readyForDelivery: string;
    orderStatus: Record<OrderStatus, string>;
  };
  footer: {
    rights: string;
    adminLogin: string;
  };
  adminGate: {
    portalTitle: string;
    portalSubtitle: string;
    signInBtn: string;
    unauthorizedTitle: string;
    unauthorizedDesc: string;
    switchAccountBtn: string;
    backToStorefrontBtn: string;
  };
  authModal: {
    titleSignIn: string;
    titleSignUp: string;
    titleReset: string;
    subtitle: string;
    tabSignIn: string;
    tabSignUp: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    forgotPasswordBtn: string;
    backToSignInBtn: string;
    submitSignIn: string;
    submitSignUp: string;
    submitReset: string;
    submitting: string;
    orContinueWith: string;
    googleBtn: string;
    closeAria: string;
    resetSentSuccess: string;
    verificationTitle: string;
    verificationDesc: string;
    resendVerificationBtn: string;
    verificationSentSuccess: string;
    checkVerifiedBtn: string;
    checkingVerification: string;
    verificationStillPending: string;
    errors: {
      missingName: string;
      invalidEmail: string;
      weakPassword: string;
      invalidCredentials: string;
      emailInUse: string;
      tooManyRequests: string;
      providerDisabled: string;
      generic: string;
    };
  };
  loadingApp: string;
  days: Record<DayOfWeek, string>;
  categories: Record<BuiltinMealCategory, string>;
  orderStatuses: Record<OrderStatus, string>;
  paymentMethods: Record<PaymentMethod, string>;
  paymentStatuses: Record<PaymentStatus, string>;
  imagePresets: Record<string, string>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ar: {
    dir: 'rtl',
    htmlTitle: 'complexe marhaba — السنغال | قائمة الطعام والطلب الإلكتروني',
    currency: 'فرنك CFA',
    nav: {
      menu: 'القائمة',
      orders: 'طلباتي',
      about: 'عن المطعم',
      admin: 'لوحة الإدارة',
      account: 'حسابي',
      cart: 'السلة',
      signIn: 'تسجيل الدخول',
    },
    hero: {
      kicker: 'داكار، السنغال · مشويات ومطبخ أصيل',
      title: 'نكهة الضيافة الأصيلة على مائدتك في قلب داكار',
      subtitle:
        'أشهى المشاوي المحضرة على الفحم، الأطباق الرئيسية المطهوة ببطء، والحلويات الشرقية الطازجة. اطلب وجبتك إلكترونياً واختر الدفع نقداً أو عبر Wave وOrange Money والبطاقة.',
      welcome: 'أهلاً بك،',
      guestDefault: 'ضيفنا الكريم',
      exploreCta: 'تصفح القائمة واطلب الآن',
      signInCta: 'تسجيل الدخول بالبريد الإلكتروني',
      signingIn: 'جاري تسجيل الدخول...',
      loginNotice: 'يتطلب تسجيل الدخول بالبريد الإلكتروني أو Google لتصفح الأسعار المباشرة وإتمام الطلبات.',
      popupClosedError: 'تم إغلاق نافذة تسجيل الدخول قبل الإتمام.',
      genericAuthError: 'حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة مرة أخرى.',
      altImage: 'سفرة مطعم complexe marhaba في السنغال',
      guarantees: [
        { title: 'تحضير طازج يومياً', desc: 'مكونات مختارة ولحوم طازجة' },
        { title: 'نقدي أو إلكتروني', desc: 'Wave · Orange Money · بطاقة بنكية' },
        { title: 'توصيل في داكار', desc: 'توصيل سريع أو استلام من المطعم' },
        { title: 'تحديث لحظي للطلبات', desc: 'متابعة حالة الوجبة خطوة بخطوة' },
      ],
      previewTitle: 'مختارات من قائمة الطعام',
      previewSubtitle: 'سجّل دخولك للوصول إلى القائمة الكاملة، الأسعار المحدثة من المطبخ، وسلة الطلبات.',
      customerLoginBtn: 'دخول الزبائن',
      signInToOrder: 'سجّل للطلب',
      minutesUnit: 'دقيقة',
      openAdminCta: 'فتح لوحة الإدارة',
    },
    menu: {
      title: 'قائمة الطعام والوجبات',
      subtitle: 'أسعار وتوفر محدثة مباشرة من إدارة المطعم',
      searchPlaceholder: 'ابحث عن وجبة...',
      allCategory: 'الكل',
      emptyTitle: 'لا توجد وجبات مطابقة لبحثك',
      emptyDesc: 'جرّب اختيار تصنيف آخر أو مسح كلمة البحث لعرض جميع الوجبات المتاحة.',
      showAllBtn: 'عرض جميع الوجبات',
      unavailable: 'غير متوفر حالياً',
      outOfStock: 'نفذت الكمية',
      addToCart: 'أضف إلى السلة',
      caloriesUnit: 'سعرة',
      minutesUnit: 'دقيقة',
    },
    cart: {
      confirmedTitle: 'تم تأكيد طلبك',
      drawerTitle: 'سلة الطلبات وإتمام الدفع',
      closeAria: 'إغلاق السلة',
      orderReceived: 'تم استلام طلبك بنجاح',
      orderReceivedDesc: 'وصل إشعار فوري إلى مطبخ المطعم لبدء التحضير.',
      whatsappSendBtn: 'إرسال تفاصيل الطلب عبر واتساب',
      whatsappSendDesc: 'اضغط هنا لإرسال ملخص الطلب مباشرة إلى واتساب المطعم لتأكيد التواصل الفوري.',
      copySummaryBtn: 'نسخ تفاصيل الطلب',
      copiedSummary: 'تم نسخ تفاصيل الطلب!',
      trackOrder: 'متابعة حالة الطلب',
      backToMenu: 'العودة للقائمة',
      emptyTitle: 'السلة فارغة',
      emptyDesc: 'أضف وجباتك المفضلة من القائمة للمتابعة.',
      perMeal: 'للوجبة',
      deliveryMethodTitle: 'طريقة الاستلام',
      deliveryOption: 'توصيل في داكار (+1,500 فرنك CFA)',
      pickupOption: 'استلام من المطعم (مجاني)',
      pickupAddressValue: 'استلام مباشر من مطعم complexe marhaba — داكار',
      fullName: 'الاسم الكامل',
      phone: 'رقم الهاتف (السنغال)',
      address: 'عنوان التوصيل التفصيلي',
      addressPlaceholder: 'الحي، الشارع، رقم المبنى (مثال: المادي، داكار)',
      notes: 'ملاحظات للمطبخ (اختياري)',
      notesPlaceholder: 'مثال: بدون بصل، إضافة ثومية',
      paymentMethodTitle: 'طريقة الدفع',
      cashTitle: 'دفع نقدي',
      cashDesc: 'عند التوصيل أو الاستلام',
      electronicTitle: 'دفع إلكتروني',
      electronicDesc: 'Wave · Orange Money · بطاقة بنكية',
      cardHolder: 'الاسم أو رقم الحساب الإلكتروني',
      cardHolderPlaceholder: 'الاسم على البطاقة أو حساب Wave / OM',
      cardLast4: 'رقم المرجع أو آخر 4 أرقام',
      subtotal: 'المجموع الفرعي',
      deliveryFee: 'رسوم التوصيل',
      total: 'الإجمالي النهائي',
      submitting: 'جاري تأكيد الطلب...',
      payElectronicBtn: 'أرسل الطلب — دفع إلكتروني',
      confirmCashBtn: 'تأكيد الطلب — دفع نقدي',
      errors: {
        emptyCart: 'السلة فارغة حالياً.',
        missingName: 'يرجى إدخال اسم الزبون.',
        invalidPhone: 'يرجى إدخال رقم جوال صحيح (5 أرقام على الأقل).',
        missingAddress: 'يرجى إدخال عنوان التوصيل.',
        invalidCard: 'يرجى إدخال اسم حامل البطاقة وآخر 4 أرقام لإتمام الدفع الإلكتروني.',
        genericSubmit: 'تعذر إرسال الطلب، يرجى المحاولة مرة أخرى.',
      },
    },
    ordersView: {
      title: 'طلباتي ومتابعة التحضير',
      subtitle: 'يتم تحديث حالة كل طلب تلقائياً فور تغييره من لوحة المطعم',
      newOrderBtn: 'طلب وجبة جديدة',
      emptyTitle: 'لا توجد طلبات سابقة',
      emptyDesc: 'عند إتمام أول طلب من قائمة الطعام، سيظهر هنا مع تتبع الحالة المباشر.',
      browseMenuBtn: 'استعراض قائمة الطعام',
      addressPrefix: 'العنوان:',
      notesPrefix: 'ملاحظات:',
      totalPrefix: 'الإجمالي:',
      cancelling: 'جاري الإلغاء...',
      cancelOrder: 'إلغاء الطلب',
      sendWhatsappBtn: 'إرسال عبر واتساب',
      accountTitle: 'بيانات حسابي',
      signOut: 'تسجيل الخروج',
      nameLabel: 'الاسم',
      phoneLabel: 'رقم الجوال',
      defaultAddressLabel: 'عنوان التوصيل الافتراضي في داكار',
      addressPlaceholder: 'الحي، الشارع (مثال: بلاتو / المادي)',
      profileSaved: 'تم حفظ بيانات التوصيل بنجاح.',
      profileError: 'تعذر حفظ البيانات.',
      saving: 'جاري الحفظ...',
      saveChanges: 'حفظ التعديلات',
    },
    about: {
      kicker: 'قصة مطعم complexe marhaba · داكار، السنغال',
      title: 'أصالة المذاق وكرم الضيافة السنغالية',
      p1: 'نختار في مطعم complexe marhaba في السنغال أجود اللحوم الطازجة والتوابل الأصيلة يومياً، لنقدم أطباقاً تجمع بين عراقة المطبخ الشرقي وحفاوة الضيافة في داكار.',
      p2: 'يتيح لك موقعنا تصفح قائمة الطعام المحدثة لحظياً من إدارة المطعم، واختيار طريقة الدفع التي تناسبك سواء نقداً عند الاستلام أو إلكترونياً عبر Wave وOrange Money أو البطاقة البنكية.',
      hoursLabel: 'ساعات العمل (داكار)',
      hoursValue: 'يومياً 12:00 ظهراً – 00:30 ليلاً',
      statusOpenNow: 'مفتوح الآن',
      statusClosedNow: 'مغلق الآن',
      statusTempClosed: 'مغلق مؤقتاً',
      dailyPrefix: 'يومياً',
      closedDay: 'مغلق',
      paymentLabel: 'طرق الدفع',
      paymentValue: 'نقدي · Wave · Orange Money · بطاقة',
      directLabel: 'الطلبات المباشرة',
      directValue: 'تأكيد وإشعار فوري للمطبخ',
    },
    admin: {
      panelTitle: 'لوحة إدارة المطعم',
      tabNotifications: 'الإشعارات المباشرة',
      tabOrders: 'إدارة الطلبات',
      tabMeals: 'الوجبات والأسعار',
      tabHours: 'ساعات العمل',
      previewStorefront: 'معاينة واجهة الزبائن',
      signOut: 'تسجيل الخروج',
      kpiRevenue: 'إجمالي المبيعات',
      kpiActiveOrders: 'الطلبات النشطة',
      kpiUnreadAlerts: 'إشعارات غير مقروءة',
      kpiAvailableMeals: 'الوجبات المتوفرة',
      notifTitle: 'إشعارات الطلبات الواردة',
      notifSubtitle: 'تصل التنبيهات فورياً عند قيام أي زبون بتأكيد طلب جديد',
      markAllRead: 'تحديد الكل كمقروء',
      noNotifTitle: 'لا توجد إشعارات بعد',
      noNotifDesc: 'عند استلام أول طلب من الزبائن، سيظهر الإشعار هنا مباشرة مع تفاصيل الدفع.',
      statusRead: 'مقروء',
      statusNew: 'جديد',
      customerPrefix: 'الزبون:',
      viewOrderBtn: 'عرض الطلب',
      markReadBtn: 'تمت القراءة',
      ordersTitle: 'إدارة طلبات الزبائن',
      ordersSubtitle: 'متابعة حالة التحضير وتأكيد التحصيل النقدي',
      filterAll: 'الكل',
      noFilteredOrders: 'لا توجد طلبات ضمن هذا التصنيف',
      statusLabel: 'الحالة:',
      addressLabel: 'العنوان:',
      notesLabel: 'ملاحظات:',
      startPreparing: 'بدء التحضير',
      markReady: 'جاهز للاستلام',
      markDelivered: 'تأكيد التوصيل',
      confirmCashPaid: 'تأكيد التحصيل نقداً',
      confirmElectronicPaid: 'تأكيد استلام الدفع الإلكتروني',
      cancelOrder: 'إلغاء الطلب',
      mealsTitle: 'إدارة الوجبات وتعديل الأسعار',
      mealsSubtitle: 'إضافة وجبات، تعديل الأسعار فورياً، تغيير التوفر، أو حذف الوجبات',
      searchMealsPlaceholder: 'بحث في الوجبات...',
      restoreDefaults: 'استعادة القائمة الافتراضية',
      restoring: 'جاري الإضافة...',
      addMealBtn: 'إضافة وجبة جديدة',
      noMealsTitle: 'لا توجد وجبات مضافة حالياً',
      addFirstMeal: 'إضافة أول وجبة',
      loadReadyMenu: 'تحميل القائمة الجاهزة',
      colMeal: 'الوجبة',
      colCategory: 'التصنيف',
      colPrice: 'السعر المباشر (فرنك CFA)',
      colStatus: 'الحالة',
      colActions: 'إجراءات',
      availableToggleOn: 'متوفر (اضغط للإيقاف)',
      availableToggleOff: 'غير متوفر (اضغط للتفعيل)',
      confirmDelete: 'تأكيد الحذف',
      deleting: 'جاري...',
      cancelBtn: 'إلغاء',
      modalEditTitle: 'تعديل وجبة:',
      modalAddTitle: 'إضافة وجبة جديدة للقائمة',
      fieldName: 'اسم الوجبة',
      fieldDesc: 'الوصف',
      fieldCategory: 'التصنيف',
      fieldPrice: 'السعر (فرنك CFA)',
      fieldPrep: 'مدة التحضير (دقيقة)',
      fieldCalories: 'السعرات الحرارية',
      fieldImage: 'صورة الوجبة',
      fieldAvailable: 'متوفرة للطلب',
      fieldFeatured: 'طبق مميز',
      savingBtn: 'جاري الحفظ...',
      saveEditsBtn: 'حفظ التعديلات',
      createMealBtn: 'إضافة الوجبة',
      imageModePreset: 'صورة جاهزة',
      imageModeUpload: 'رفع صورة',
      imageModeUrl: 'رابط صورة',
      uploadPhotoBtn: 'اختر صورة من الجهاز',
      uploadPhotoHint: 'يتم ضغط الصورة تلقائياً لتعمل بسرعة (JPG / PNG / WebP)',
      imageUrlPlaceholder: 'https://example.com/photo.jpg',
      imagePreviewLabel: 'معاينة الصورة',
      imageProcessing: 'جاري تجهيز الصورة...',
      imageTooLarge: 'حجم الصورة كبير جداً، يرجى اختيار صورة أصغر.',
      imageInvalidFile: 'يرجى اختيار ملف صورة صالح.',
      addCategoryBtn: 'إضافة تصنيف',
      categoriesSectionTitle: 'تصنيفات القائمة',
      categoryModalTitle: 'إضافة تصنيف جديد',
      categoryNameLabel: 'اسم التصنيف',
      categoryNamePlaceholder: 'مثال: مشروبات أو حلويات',
      categoryNameFrLabel: 'الاسم بالفرنسية (اختياري)',
      categoryNameEnLabel: 'الاسم بالإنجليزية (اختياري)',
      createCategoryBtn: 'حفظ التصنيف',
      customCategoryBadge: 'تصنيف مخصص',
      deleteCategoryAria: 'حذف التصنيف',
      categoryInUseError: 'لا يمكن حذف تصنيف يحتوي على وجبات. انقل الوجبات أو احذفها أولاً.',
      categoryNameError: 'اسم التصنيف يجب أن يكون حرفين على الأقل.',
      hoursTitle: 'إدارة ساعات العمل',
      hoursSubtitle: 'تحديد أوقات الفتح والإغلاق لكل يوم وحالة المطعم الحالية',
      hoursStatusLabel: 'حالة المطعم الحالية',
      hoursOpenMode: 'مفتوح حسب الجدول الأسبوعي',
      hoursTempClosedMode: 'مغلق مؤقتاً (إغلاق استثنائي)',
      hoursQuickApplyTitle: 'تطبيق سريع على جميع الأيام',
      hoursApplyAllBtn: 'تطبيق على الكل',
      hoursDayCol: 'اليوم',
      hoursStatusCol: 'الحالة',
      hoursOpenCol: 'وقت الفتح',
      hoursCloseCol: 'وقت الإغلاق',
      hoursDayOpen: 'مفتوح',
      hoursDayClosed: 'مغلق',
      hoursNoteLabel: 'ملاحظة للزبائن (اختياري)',
      hoursNotePlaceholder: 'مثال: خدمة التوصيل متاحة حتى منتصف الليل',
      hoursSaveBtn: 'حفظ ساعات العمل',
      hoursSavedSuccess: 'تم تحديث ساعات العمل بنجاح وستظهر فوراً للزبائن.',
      hoursResetDefault: 'إعادة للافتراضي (12:00 – 00:30)',
      hoursSaveError: 'تعذر حفظ ساعات العمل، يرجى التحقق من الأوقات المدخلة.',
      hoursInvalidTime: 'يرجى إدخال وقت صحيح بصيغة HH:MM.',
      editHoursBtn: 'تعديل ساعات العمل',
      currentHoursPrefix: 'ساعات العمل:',
      whatsappPhoneLabel: 'رقم واتساب المطعم لاستقبال الطلبات (مع رمز الدولة)',
      whatsappPhonePlaceholder: '+221770000000',
      whatsappPhoneHint: 'عند إتمام أي طلب، يظهر للزبون زر لإرسال تفاصيل الطلب مباشرة إلى هذا الرقم.',
      whatsappInvalidPhone: 'يرجى إدخال رقم واتساب صحيح (مثال: +221771234567) أو تركه فارغاً.',
      whatsappCustomerBtn: 'مراسلة عبر واتساب',
      soundOn: 'صوت التنبيهات مفعّل',
      soundOff: 'اضغط لتفعيل صوت الطلبات الجديدة',
      whatsappMissingBanner: 'لم يتم تعيين رقم واتساب المطعم بعد لتلقي نسخ الطلبات عبر واتساب.',
      whatsappConfigureBtn: 'إعداد رقم الواتساب',
      errors: {
        nameMin: 'اسم الوجبة يجب أن يكون حرفين على الأقل.',
        descMin: 'يرجى كتابة وصف مختصر للوجبة.',
        priceRange: 'السعر يجب أن يكون أكبر من 0 وأقل من 500,000 فرنك CFA.',
        prepRange: 'مدة التحضير يجب أن تكون بين 1 و 180 دقيقة.',
        caloriesRange: 'السعرات الحرارية يجب أن تكون بين 0 و 5000.',
        saveFailed: 'تعذر حفظ بيانات الوجبة.',
      },
    },
    toast: {
      openDashboard: 'فتح لوحة الإدارة',
      newOrderTitlePrefix: 'طلب جديد من',
      stopSound: 'إيقاف الصوت',
      dismiss: 'إغلاق',
      readyForDelivery: 'طلبك جاهز وسيصلك قريباً',
      orderStatus: {
        pending: 'عاد طلبك إلى الانتظار',
        preparing: 'تم قبول طلبك وهو قيد التحضير',
        ready: 'طلبك جاهز للاستلام',
        delivered: 'تم تسليم طلبك، بالهناء والشفاء',
        cancelled: 'تم إلغاء طلبك',
      },
    },
    footer: {
      rights: 'complexe marhaba — جميع الحقوق محفوظة ©',
      adminLogin: 'دخول لوحة الإدارة',
    },
    adminGate: {
      portalTitle: 'بوابة إدارة مطعم complexe marhaba',
      portalSubtitle: 'لوحة تحكم مستقلة لإدارة الوجبات والأسعار والطلبات والإشعارات الفورية.',
      signInBtn: 'تسجيل الدخول للإدارة',
      unauthorizedTitle: 'هذه البوابة مخصصة لإدارة المطعم فقط',
      unauthorizedDesc: 'الحساب المسجّل حالياً حساب زبون ولا يملك صلاحيات الإدارة. يرجى تسجيل الدخول بحساب الإدارة المعتمد.',
      switchAccountBtn: 'تبديل الحساب',
      backToStorefrontBtn: 'العودة لواجهة الزبائن',
    },
    authModal: {
      titleSignIn: 'تسجيل الدخول بالبريد الإلكتروني',
      titleSignUp: 'إنشاء حساب جديد',
      titleReset: 'استعادة كلمة المرور',
      subtitle: 'سجّل الدخول ببريدك الإلكتروني لتصفح الأسعار المباشرة وإتمام ومتابعة طلباتك.',
      tabSignIn: 'تسجيل الدخول',
      tabSignUp: 'حساب جديد',
      fullNameLabel: 'الاسم الكامل',
      fullNamePlaceholder: 'أدخل اسمك الكامل',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'name@example.com',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: '••••••••',
      forgotPasswordBtn: 'نسيت كلمة المرور؟',
      backToSignInBtn: 'العودة لتسجيل الدخول',
      submitSignIn: 'تسجيل الدخول',
      submitSignUp: 'إنشاء الحساب',
      submitReset: 'إرسال رابط الاستعادة',
      submitting: 'جاري المعالجة...',
      orContinueWith: 'أو المتابعة عبر',
      googleBtn: 'المتابعة بحساب Google',
      closeAria: 'إغلاق نافذة تسجيل الدخول',
      resetSentSuccess: 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.',
      verificationTitle: 'يرجى تأكيد بريدك الإلكتروني لإتمام الطلبات',
      verificationDesc: 'أرسلنا رابط التفعيل إلى بريدك الإلكتروني. افتح الرسالة ثم اضغط على زر التحقق للمتابعة.',
      resendVerificationBtn: 'إعادة إرسال رابط التفعيل',
      verificationSentSuccess: 'تم إرسال رابط التفعيل إلى بريدك الإلكتروني بنجاح.',
      checkVerifiedBtn: 'تم التأكيد — متابعة',
      checkingVerification: 'جاري التحقق...',
      verificationStillPending: 'لم يتم تأكيد البريد الإلكتروني بعد. يرجى فتح رابط التفعيل في بريدك ثم المحاولة مجدداً.',
      errors: {
        missingName: 'يرجى إدخال الاسم الكامل.',
        invalidEmail: 'يرجى إدخال عنوان بريد إلكتروني صحيح.',
        weakPassword: 'كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.',
        invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
        emailInUse: 'هذا البريد الإلكتروني مسجّل بالفعل. يمكنك تسجيل الدخول أو استعادة كلمة المرور.',
        tooManyRequests: 'تم إجراء محاولات كثيرة. يرجى الانتظار قليلاً والمحاولة مجدداً.',
        providerDisabled: 'تسجيل الدخول بالبريد الإلكتروني غير مفعّل حالياً في Firebase Console. يرجى تفعيل خيار Email/Password أولاً.',
        generic: 'تعذر إتمام العملية. يرجى التحقق من البيانات والمحاولة مرة أخرى.',
      },
    },
    loadingApp: 'جاري تهيئة مطعم complexe marhaba...',
    days: {
      sat: 'السبت',
      sun: 'الأحد',
      mon: 'الاثنين',
      tue: 'الثلاثاء',
      wed: 'الأربعاء',
      thu: 'الخميس',
      fri: 'الجمعة',
    },
    categories: {
      fast_food: 'فاست فود (Fast-Food)',
      pizza: 'بيتزا (Pizza)',
      tacos: 'تاكوس (Tacos)',
      dibiterie: 'ديبيتيري ومشاوي (Dibiterie)',
      grills: 'مشاوي على الفحم',
      mains: 'أطباق رئيسية',
      burgers: 'برجر مرحبا',
      seafood: 'مأكولات بحرية',
      appetizers: 'مقبلات باردة وساخنة',
      desserts: 'حلويات شرقية',
      drinks: 'مشروبات طازجة',
    },
    orderStatuses: {
      pending: 'قيد الانتظار',
      preparing: 'قيد التحضير',
      ready: 'جاهز للاستلام',
      delivered: 'تم التوصيل',
      cancelled: 'ملغي',
    },
    paymentMethods: {
      cash: 'نقدي عند الاستلام',
      electronic: 'دفع إلكتروني',
    },
    paymentStatuses: {
      pending_cash: 'بانتظار الدفع النقدي',
      pending_electronic: 'دفع إلكتروني بانتظار تأكيد المطعم',
      paid_electronic: 'مدفوع إلكترونياً (مؤكَّد)',
      paid_cash: 'تم التحصيل نقداً',
    },
    imagePresets: {
      '/src/assets/images/meal_truffle_burger_1795959140795.jpg': 'برجر / ساندويتش',
      'svg:pizza': 'بيتزا (رسم توضيحي)',
      'svg:tacos': 'تاكوس (رسم توضيحي)',
      'svg:chawarma': 'شاورما / ساندويتش (رسم توضيحي)',
      'svg:fataya': 'فطايا (رسم توضيحي)',
      'svg:chicken': 'دجاج محمر / ديبي (رسم توضيحي)',
      '/src/assets/images/meal_mixed_grill_1795959140691.jpg': 'مشاوي وبروشيت',
      '/src/assets/images/meal_mansaf_lamb_1795959140274.jpg': 'ديبي لحم الضأن',
      '/src/assets/images/meal_salmon_quinoa_1795959141465.jpg': 'سمك مقلي',
      '/src/assets/images/hero_restaurant_feast_1795959140579.jpg': 'طبق عائلي / مشترك',
      '/src/assets/images/meal_kunafa_dessert_1795959142029.jpg': 'كنافة بالفستق الحلبي',
      'svg:appetizer': 'رسم فني — مقبلات شرقية',
      'svg:drink': 'رسم فني — مشروبات طازجة',
      'svg:main': 'رسم فني — طبق رئيسي',
    },
  },
  fr: {
    dir: 'ltr',
    htmlTitle: 'complexe marhaba — Sénégal | Menu & Commande en ligne',
    currency: 'FCFA',
    nav: {
      menu: 'Menu',
      orders: 'Mes commandes',
      about: 'À propos',
      admin: 'Administration',
      account: 'Mon compte',
      cart: 'Panier',
      signIn: 'Connexion',
    },
    hero: {
      kicker: 'Dakar, Sénégal · Grillades au feu de bois & Cuisine authentique',
      title: 'La saveur authentique de l’hospitalité au cœur de Dakar',
      subtitle:
        'Découvrez nos grillades au charbon de bois, plats mijotés et pâtisseries orientales préparées chaque jour. Commandez en ligne et payez en espèces ou via Wave, Orange Money et carte.',
      welcome: 'Bienvenue,',
      guestDefault: 'Cher client',
      exploreCta: 'Parcourir le menu et commander',
      signInCta: 'Se connecter par e-mail',
      signingIn: 'Connexion en cours...',
      loginNotice: 'La connexion par e-mail ou Google est requise pour consulter les tarifs en direct et passer commande.',
      popupClosedError: 'La fenêtre de connexion a été fermée avant la validation.',
      genericAuthError: 'Erreur lors de la connexion. Veuillez réessayer.',
      altImage: 'Table gastronomique du complexe marhaba au Sénégal',
      guarantees: [
        { title: 'Préparation fraîche', desc: 'Ingrédients sélectionnés chaque matin' },
        { title: 'Espèces ou mobile', desc: 'Wave · Orange Money · Carte bancaire' },
        { title: 'Livraison à Dakar', desc: 'Livraison rapide ou retrait sur place' },
        { title: 'Suivi en direct', desc: 'Statut de préparation mis à jour en temps réel' },
      ],
      previewTitle: 'Sélection de notre carte',
      previewSubtitle: 'Connectez-vous pour accéder au menu complet, aux prix en direct et au panier.',
      customerLoginBtn: 'Espace client',
      signInToOrder: 'Connexion requise',
      minutesUnit: 'min',
      openAdminCta: 'Ouvrir l’administration',
    },
    menu: {
      title: 'Carte & Plats du jour',
      subtitle: 'Prix et disponibilités synchronisés en direct avec la cuisine',
      searchPlaceholder: 'Rechercher un plat...',
      allCategory: 'Tous',
      emptyTitle: 'Aucun plat trouvé',
      emptyDesc: 'Essayez une autre catégorie ou effacez votre recherche.',
      showAllBtn: 'Voir tous les plats',
      unavailable: 'Indisponible actuellement',
      outOfStock: 'Épuisé',
      addToCart: 'Ajouter au panier',
      caloriesUnit: 'kcal',
      minutesUnit: 'min',
    },
    cart: {
      confirmedTitle: 'Commande confirmée',
      drawerTitle: 'Votre panier & Paiement',
      closeAria: 'Fermer le panier',
      orderReceived: 'Commande reçue avec succès',
      orderReceivedDesc: 'La cuisine a reçu une notification immédiate pour démarrer la préparation.',
      whatsappSendBtn: 'Envoyer la commande sur WhatsApp',
      whatsappSendDesc: 'Cliquez ci-dessous pour transmettre aussi le récapitulatif directement sur le WhatsApp du restaurant.',
      copySummaryBtn: 'Copier les détails',
      copiedSummary: 'Détails copiés !',
      trackOrder: 'Suivre ma commande',
      backToMenu: 'Retour au menu',
      emptyTitle: 'Votre panier est vide',
      emptyDesc: 'Ajoutez vos plats favoris depuis la carte pour commander.',
      perMeal: 'par plat',
      deliveryMethodTitle: 'Mode de réception',
      deliveryOption: 'Livraison à Dakar (+1 500 FCFA)',
      pickupOption: 'Retrait sur place (Gratuit)',
      pickupAddressValue: 'Retrait direct au complexe marhaba — Dakar',
      fullName: 'Nom complet',
      phone: 'Téléphone (Sénégal)',
      address: 'Adresse de livraison',
      addressPlaceholder: 'Quartier, rue, immeuble (ex : Almadies, Dakar)',
      notes: 'Notes pour la cuisine (optionnel)',
      notesPlaceholder: 'Ex : sans oignons, sauce à part',
      paymentMethodTitle: 'Mode de paiement',
      cashTitle: 'Paiement en espèces',
      cashDesc: 'À la livraison ou au comptoir',
      electronicTitle: 'Paiement électronique',
      electronicDesc: 'Wave · Orange Money · Carte bancaire',
      cardHolder: 'Nom du titulaire / Compte mobile',
      cardHolderPlaceholder: 'Nom sur la carte ou compte Wave / OM',
      cardLast4: 'Référence ou 4 derniers chiffres',
      subtotal: 'Sous-total',
      deliveryFee: 'Frais de livraison',
      total: 'Total TTC',
      submitting: 'Confirmation en cours...',
      payElectronicBtn: 'Envoyer la commande (paiement électronique)',
      confirmCashBtn: 'Confirmer (Paiement espèces)',
      errors: {
        emptyCart: 'Votre panier est actuellement vide.',
        missingName: 'Veuillez saisir votre nom.',
        invalidPhone: 'Veuillez saisir un numéro de téléphone valide (5 chiffres min).',
        missingAddress: 'Veuillez saisir l’adresse de livraison.',
        invalidCard: 'Veuillez saisir le titulaire et la référence ou les 4 derniers chiffres.',
        genericSubmit: 'Impossible d’envoyer la commande. Réessayez.',
      },
    },
    ordersView: {
      title: 'Mes commandes & Suivi',
      subtitle: 'Chaque étape est mise à jour en direct par le restaurant',
      newOrderBtn: 'Nouvelle commande',
      emptyTitle: 'Aucune commande passée',
      emptyDesc: 'Vos commandes apparaîtront ici avec leur statut en temps réel.',
      browseMenuBtn: 'Découvrir le menu',
      addressPrefix: 'Adresse :',
      notesPrefix: 'Notes :',
      totalPrefix: 'Total :',
      cancelling: 'Annulation...',
      cancelOrder: 'Annuler la commande',
      sendWhatsappBtn: 'Envoyer sur WhatsApp',
      accountTitle: 'Mon profil client',
      signOut: 'Déconnexion',
      nameLabel: 'Nom',
      phoneLabel: 'Téléphone',
      defaultAddressLabel: 'Adresse de livraison par défaut à Dakar',
      addressPlaceholder: 'Quartier, rue (ex : Plateau / Almadies)',
      profileSaved: 'Coordonnées enregistrées avec succès.',
      profileError: 'Impossible d’enregistrer les modifications.',
      saving: 'Enregistrement...',
      saveChanges: 'Enregistrer',
    },
    about: {
      kicker: 'À propos de complexe marhaba · Dakar, Sénégal',
      title: 'L’art culinaire allié à l’hospitalité sénégalaise',
      p1: 'Chez complexe marhaba au Sénégal, nous sélectionnons chaque matin des viandes fraîches et des épices authentiques pour offrir une cuisine généreuse à Dakar.',
      p2: 'Notre plateforme vous permet de consulter la carte actualisée en direct, de payer en espèces ou via Wave, Orange Money et carte, et de suivre votre commande.',
      hoursLabel: 'Horaires d’ouverture (Dakar)',
      hoursValue: 'Tous les jours 12h00 – 00h30',
      statusOpenNow: 'Ouvert maintenant',
      statusClosedNow: 'Fermé actuellement',
      statusTempClosed: 'Fermé temporairement',
      dailyPrefix: 'Tous les jours',
      closedDay: 'Fermé',
      paymentLabel: 'Paiements acceptés',
      paymentValue: 'Espèces · Wave · Orange Money · Carte',
      directLabel: 'Commandes directes',
      directValue: 'Notification instantanée en cuisine',
    },
    admin: {
      panelTitle: 'Administration du restaurant',
      tabNotifications: 'Notifications en direct',
      tabOrders: 'Gestion des commandes',
      tabMeals: 'Plats & Tarifs',
      tabHours: 'Horaires d’ouverture',
      previewStorefront: 'Voir côté client',
      signOut: 'Déconnexion',
      kpiRevenue: 'Chiffre d’affaires',
      kpiActiveOrders: 'Commandes actives',
      kpiUnreadAlerts: 'Alertes non lues',
      kpiAvailableMeals: 'Plats disponibles',
      notifTitle: 'Notifications de commandes',
      notifSubtitle: 'Alertes instantanées dès qu’un client valide une commande',
      markAllRead: 'Tout marquer comme lu',
      noNotifTitle: 'Aucune notification',
      noNotifDesc: 'Les nouvelles commandes apparaîtront ici en temps réel avec le mode de paiement.',
      statusRead: 'Lu',
      statusNew: 'Nouveau',
      customerPrefix: 'Client :',
      viewOrderBtn: 'Voir la commande',
      markReadBtn: 'Marquer comme lu',
      ordersTitle: 'Suivi des commandes clients',
      ordersSubtitle: 'Mettez à jour l’avancement et confirmez les encaissements en espèces',
      filterAll: 'Toutes',
      noFilteredOrders: 'Aucune commande dans ce statut',
      statusLabel: 'Statut :',
      addressLabel: 'Adresse :',
      notesLabel: 'Notes :',
      startPreparing: 'Lancer la préparation',
      markReady: 'Prêt pour retrait',
      markDelivered: 'Marquer livrée',
      confirmCashPaid: 'Encaissement espèces reçu',
      confirmElectronicPaid: 'Paiement électronique reçu',
      cancelOrder: 'Annuler',
      mealsTitle: 'Gestion du menu & des prix',
      mealsSubtitle: 'Ajoutez des plats, modifiez les prix en direct, gérez le stock ou supprimez',
      searchMealsPlaceholder: 'Rechercher un plat...',
      restoreDefaults: 'Restaurer le menu par défaut',
      restoring: 'Importation...',
      addMealBtn: 'Ajouter un plat',
      noMealsTitle: 'Aucun plat enregistré',
      addFirstMeal: 'Ajouter le premier plat',
      loadReadyMenu: 'Charger le menu prêt',
      colMeal: 'Plat',
      colCategory: 'Catégorie',
      colPrice: 'Prix direct (FCFA)',
      colStatus: 'Disponibilité',
      colActions: 'Actions',
      availableToggleOn: 'Disponible (cliquer pour masquer)',
      availableToggleOff: 'Indisponible (cliquer pour activer)',
      confirmDelete: 'Confirmer',
      deleting: 'Suppression...',
      cancelBtn: 'Annuler',
      modalEditTitle: 'Modifier le plat :',
      modalAddTitle: 'Ajouter un nouveau plat',
      fieldName: 'Nom du plat',
      fieldDesc: 'Description',
      fieldCategory: 'Catégorie',
      fieldPrice: 'Prix (FCFA)',
      fieldPrep: 'Temps de préparation (min)',
      fieldCalories: 'Calories',
      fieldImage: 'Illustration du plat',
      fieldAvailable: 'Disponible à la commande',
      fieldFeatured: 'Plat signature',
      savingBtn: 'Enregistrement...',
      saveEditsBtn: 'Enregistrer',
      createMealBtn: 'Ajouter le plat',
      imageModePreset: 'Galerie',
      imageModeUpload: 'Importer photo',
      imageModeUrl: 'Lien URL',
      uploadPhotoBtn: 'Choisir une photo',
      uploadPhotoHint: 'Compression automatique rapide (JPG / PNG / WebP)',
      imageUrlPlaceholder: 'https://exemple.com/photo.jpg',
      imagePreviewLabel: 'Aperçu de l’image',
      imageProcessing: 'Traitement de l’image...',
      imageTooLarge: 'Image trop volumineuse, veuillez en choisir une plus petite.',
      imageInvalidFile: 'Veuillez choisir un fichier image valide.',
      addCategoryBtn: 'Nouvelle catégorie',
      categoriesSectionTitle: 'Catégories du menu',
      categoryModalTitle: 'Ajouter une catégorie',
      categoryNameLabel: 'Nom de la catégorie',
      categoryNamePlaceholder: 'Ex : Boissons ou Desserts',
      categoryNameFrLabel: 'Nom en français (optionnel)',
      categoryNameEnLabel: 'Nom en anglais (optionnel)',
      createCategoryBtn: 'Enregistrer la catégorie',
      customCategoryBadge: 'Personnalisée',
      deleteCategoryAria: 'Supprimer la catégorie',
      categoryInUseError: 'Impossible de supprimer une catégorie contenant encore des plats.',
      categoryNameError: 'Le nom doit contenir au moins 2 caractères.',
      hoursTitle: 'Gestion des horaires d’ouverture',
      hoursSubtitle: 'Définissez les heures d’ouverture quotidiennes et le statut du restaurant',
      hoursStatusLabel: 'Statut actuel du restaurant',
      hoursOpenMode: 'Ouvert selon le planning hebdomadaire',
      hoursTempClosedMode: 'Fermé temporairement',
      hoursQuickApplyTitle: 'Appliquer à tous les jours',
      hoursApplyAllBtn: 'Appliquer partout',
      hoursDayCol: 'Jour',
      hoursStatusCol: 'Statut',
      hoursOpenCol: 'Ouverture',
      hoursCloseCol: 'Fermeture',
      hoursDayOpen: 'Ouvert',
      hoursDayClosed: 'Fermé',
      hoursNoteLabel: 'Note pour les clients (optionnel)',
      hoursNotePlaceholder: 'Ex : Livraison assurée jusqu’à minuit',
      hoursSaveBtn: 'Enregistrer les horaires',
      hoursSavedSuccess: 'Horaires mis à jour et visibles immédiatement côté client.',
      hoursResetDefault: 'Réinitialiser (12:00 – 00:30)',
      hoursSaveError: 'Impossible d’enregistrer les horaires. Vérifiez les heures saisies.',
      hoursInvalidTime: 'Veuillez saisir une heure valide au format HH:MM.',
      editHoursBtn: 'Modifier les horaires',
      currentHoursPrefix: 'Horaires :',
      whatsappPhoneLabel: 'Numéro WhatsApp du restaurant (avec indicatif)',
      whatsappPhonePlaceholder: '+221770000000',
      whatsappPhoneHint: 'Après chaque commande, un bouton permet au client d’envoyer les détails directement sur ce numéro WhatsApp.',
      whatsappInvalidPhone: 'Veuillez saisir un numéro WhatsApp valide (ex : +221771234567) ou laisser vide.',
      whatsappCustomerBtn: 'Contacter sur WhatsApp',
      soundOn: 'Son des alertes activé',
      soundOff: 'Appuyez pour activer le son des commandes',
      whatsappMissingBanner: 'Aucun numéro WhatsApp n’est configuré pour recevoir les commandes.',
      whatsappConfigureBtn: 'Configurer WhatsApp',
      errors: {
        nameMin: 'Le nom doit contenir au moins 2 caractères.',
        descMin: 'Veuillez saisir une brève description.',
        priceRange: 'Le prix doit être compris entre 1 et 500 000 FCFA.',
        prepRange: 'Le temps de préparation doit être entre 1 et 180 min.',
        caloriesRange: 'Les calories doivent être entre 0 et 5000.',
        saveFailed: 'Erreur lors de l’enregistrement du plat.',
      },
    },
    toast: {
      openDashboard: 'Ouvrir l’administration',
      newOrderTitlePrefix: 'Nouvelle commande de',
      stopSound: 'Couper le son',
      dismiss: 'Fermer',
      readyForDelivery: 'Votre commande est prête et arrive bientôt',
      orderStatus: {
        pending: 'Votre commande est de nouveau en attente',
        preparing: 'Votre commande est acceptée et en préparation',
        ready: 'Votre commande est prête à être retirée',
        delivered: 'Votre commande a été remise, bon appétit',
        cancelled: 'Votre commande a été annulée',
      },
    },
    footer: {
      rights: 'complexe marhaba — Tous droits réservés ©',
      adminLogin: 'Accès Administration',
    },
    adminGate: {
      portalTitle: 'Portail d’Administration — complexe marhaba',
      portalSubtitle: 'Espace indépendant dédié à la gestion des plats, des tarifs, des commandes et des alertes.',
      signInBtn: 'Connexion Administrateur',
      unauthorizedTitle: 'Accès réservé à la direction du restaurant',
      unauthorizedDesc: 'Le compte actuellement connecté est un compte client sans droits d’administration. Veuillez utiliser le compte administrateur autorisé.',
      switchAccountBtn: 'Changer de compte',
      backToStorefrontBtn: 'Retour au menu client',
    },
    authModal: {
      titleSignIn: 'Connexion par e-mail',
      titleSignUp: 'Créer un compte',
      titleReset: 'Réinitialiser le mot de passe',
      subtitle: 'Connectez-vous avec votre adresse e-mail pour voir les prix en direct et commander.',
      tabSignIn: 'Connexion',
      tabSignUp: 'Inscription',
      fullNameLabel: 'Nom complet',
      fullNamePlaceholder: 'Votre nom complet',
      emailLabel: 'Adresse e-mail',
      emailPlaceholder: 'nom@exemple.com',
      passwordLabel: 'Mot de passe',
      passwordPlaceholder: '••••••••',
      forgotPasswordBtn: 'Mot de passe oublié ?',
      backToSignInBtn: 'Retour à la connexion',
      submitSignIn: 'Se connecter',
      submitSignUp: 'Créer le compte',
      submitReset: 'Envoyer le lien',
      submitting: 'Traitement...',
      orContinueWith: 'Ou continuer avec',
      googleBtn: 'Continuer avec Google',
      closeAria: 'Fermer la fenêtre de connexion',
      resetSentSuccess: 'Un lien de réinitialisation a été envoyé à votre adresse e-mail.',
      verificationTitle: 'Confirmez votre e-mail pour commander',
      verificationDesc: 'Un lien de vérification a été envoyé à votre boîte mail. Ouvrez-le puis cliquez sur Vérifier pour continuer.',
      resendVerificationBtn: 'Renvoyer l’e-mail',
      verificationSentSuccess: 'E-mail de vérification envoyé avec succès.',
      checkVerifiedBtn: 'J’ai confirmé — Continuer',
      checkingVerification: 'Vérification...',
      verificationStillPending: 'Votre adresse e-mail n’est pas encore confirmée. Cliquez sur le lien reçu puis réessayez.',
      errors: {
        missingName: 'Veuillez saisir votre nom complet.',
        invalidEmail: 'Veuillez saisir une adresse e-mail valide.',
        weakPassword: 'Le mot de passe doit contenir au moins 6 caractères.',
        invalidCredentials: 'E-mail ou mot de passe incorrect.',
        emailInUse: 'Cette adresse e-mail est déjà utilisée. Connectez-vous ou réinitialisez votre mot de passe.',
        tooManyRequests: 'Trop de tentatives. Veuillez patienter un moment avant de réessayer.',
        providerDisabled: 'La connexion par e-mail n’est pas encore activée dans la console Firebase (Email/Password).',
        generic: 'Impossible de valider votre connexion. Veuillez réessayer.',
      },
    },
    loadingApp: 'Chargement de complexe marhaba...',
    days: {
      sat: 'Samedi',
      sun: 'Dimanche',
      mon: 'Lundi',
      tue: 'Mardi',
      wed: 'Mercredi',
      thu: 'Jeudi',
      fri: 'Vendredi',
    },
    categories: {
      fast_food: 'Fast-Food',
      pizza: 'Pizza',
      tacos: 'Tacos',
      dibiterie: 'Dibiterie & Grillades',
      grills: 'Grillades au feu de bois',
      mains: 'Plats principaux',
      burgers: 'Burgers Marhaba',
      seafood: 'Fruits de mer',
      appetizers: 'Entrées chaudes & froides',
      desserts: 'Desserts orientaux',
      drinks: 'Boissons fraîches',
    },
    orderStatuses: {
      pending: 'En attente',
      preparing: 'En préparation',
      ready: 'Prêt',
      delivered: 'Livré',
      cancelled: 'Annulé',
    },
    paymentMethods: {
      cash: 'Espèces à la livraison',
      electronic: 'Paiement électronique',
    },
    paymentStatuses: {
      pending_cash: 'Paiement espèces en attente',
      pending_electronic: 'Paiement électronique en attente de confirmation',
      paid_electronic: 'Payé par voie électronique (confirmé)',
      paid_cash: 'Encaissé en espèces',
    },
    imagePresets: {
      '/src/assets/images/meal_truffle_burger_1795959140795.jpg': 'Burger / Sandwich',
      'svg:pizza': 'Pizza (Illustration)',
      'svg:tacos': 'Tacos (Illustration)',
      'svg:chawarma': 'Chawarma / Sandwich (Illustration)',
      'svg:fataya': 'Fataya (Illustration)',
      'svg:chicken': 'Poulet rôti / Dibi (Illustration)',
      '/src/assets/images/meal_mixed_grill_1795959140691.jpg': 'Grillades & Brochettes',
      '/src/assets/images/meal_mansaf_lamb_1795959140274.jpg': 'Dibi Agneau',
      '/src/assets/images/meal_salmon_quinoa_1795959141465.jpg': 'Poisson Frit',
      '/src/assets/images/hero_restaurant_feast_1795959140579.jpg': 'Plateau royal / Poulet entier',
      '/src/assets/images/meal_kunafa_dessert_1795959142029.jpg': 'Kunafa aux pistaches',
      'svg:appetizer': 'Illustration — Entrées orientales',
      'svg:drink': 'Illustration — Boissons fraîches',
      'svg:main': 'Illustration — Plat principal',
    },
  },
  en: {
    dir: 'ltr',
    htmlTitle: 'complexe marhaba — Senegal | Menu & Online Ordering',
    currency: 'FCFA',
    nav: {
      menu: 'Menu',
      orders: 'My Orders',
      about: 'About',
      admin: 'Admin Panel',
      account: 'Account',
      cart: 'Cart',
      signIn: 'Sign In',
    },
    hero: {
      kicker: 'Dakar, Senegal · Charcoal Grills & Authentic Kitchen',
      title: 'Authentic hospitality brought fresh to your table in Dakar',
      subtitle:
        'Charcoal-grilled meats, slow-braised signatures, and freshly baked oriental desserts. Order online and pay in cash on delivery or via Wave, Orange Money, and card.',
      welcome: 'Welcome,',
      guestDefault: 'Valued Guest',
      exploreCta: 'Browse Menu & Order',
      signInCta: 'Sign in with Email to Order',
      signingIn: 'Signing in...',
      loginNotice: 'Sign in with your email or Google to view live kitchen pricing and place orders.',
      popupClosedError: 'Sign-in window was closed before completion.',
      genericAuthError: 'Sign-in failed. Please try again.',
      altImage: 'complexe marhaba dining spread in Senegal',
      guarantees: [
        { title: 'Prepared Fresh Daily', desc: 'Handpicked ingredients and fresh cuts' },
        { title: 'Cash or Mobile Money', desc: 'Wave · Orange Money · Bank Card' },
        { title: 'Dakar Delivery', desc: 'Fast delivery or restaurant pickup' },
        { title: 'Live Order Tracking', desc: 'Follow preparation step by step' },
      ],
      previewTitle: 'Signature Menu Highlights',
      previewSubtitle: 'Sign in to access the full live menu, updated kitchen prices, and checkout.',
      customerLoginBtn: 'Customer Sign In',
      signInToOrder: 'Sign in to order',
      minutesUnit: 'min',
      openAdminCta: 'Open Admin Panel',
    },
    menu: {
      title: 'Food Menu & Dishes',
      subtitle: 'Prices and availability updated live by restaurant management',
      searchPlaceholder: 'Search for a dish...',
      allCategory: 'All',
      emptyTitle: 'No matching dishes found',
      emptyDesc: 'Try selecting another category or clearing your search query.',
      showAllBtn: 'Show all dishes',
      unavailable: 'Currently unavailable',
      outOfStock: 'Sold out',
      addToCart: 'Add to Cart',
      caloriesUnit: 'kcal',
      minutesUnit: 'min',
    },
    cart: {
      confirmedTitle: 'Order Confirmed',
      drawerTitle: 'Cart & Checkout',
      closeAria: 'Close cart',
      orderReceived: 'Your order has been received',
      orderReceivedDesc: 'An instant notification was sent to the kitchen to start preparation.',
      whatsappSendBtn: 'Send Order via WhatsApp',
      whatsappSendDesc: 'Tap below to also forward the full order summary straight to the restaurant on WhatsApp.',
      copySummaryBtn: 'Copy Order Summary',
      copiedSummary: 'Order summary copied!',
      trackOrder: 'Track Order Status',
      backToMenu: 'Back to Menu',
      emptyTitle: 'Your cart is empty',
      emptyDesc: 'Add your favorite dishes from the menu to proceed.',
      perMeal: 'each',
      deliveryMethodTitle: 'Fulfillment Method',
      deliveryOption: 'Dakar Delivery (+1,500 FCFA)',
      pickupOption: 'Restaurant Pickup (Free)',
      pickupAddressValue: 'Direct pickup at complexe marhaba — Dakar',
      fullName: 'Full Name',
      phone: 'Phone Number (Senegal)',
      address: 'Delivery Address',
      addressPlaceholder: 'District, street, building (e.g. Almadies, Dakar)',
      notes: 'Kitchen Notes (optional)',
      notesPlaceholder: 'e.g. No onions, extra garlic sauce',
      paymentMethodTitle: 'Payment Method',
      cashTitle: 'Cash Payment',
      cashDesc: 'On delivery or pickup',
      electronicTitle: 'Electronic Payment',
      electronicDesc: 'Wave · Orange Money · Bank Card',
      cardHolder: 'Cardholder / Mobile Account Name',
      cardHolderPlaceholder: 'Name on card or Wave / OM account',
      cardLast4: 'Reference or last 4 digits',
      subtotal: 'Subtotal',
      deliveryFee: 'Delivery Fee',
      total: 'Total',
      submitting: 'Confirming order...',
      payElectronicBtn: 'Send Order — Electronic Payment',
      confirmCashBtn: 'Confirm Order — Cash',
      errors: {
        emptyCart: 'Your cart is currently empty.',
        missingName: 'Please enter your full name.',
        invalidPhone: 'Please enter a valid phone number (at least 5 digits).',
        missingAddress: 'Please enter a delivery address.',
        invalidCard: 'Please enter account/cardholder name and reference or last 4 digits.',
        genericSubmit: 'Unable to submit order. Please try again.',
      },
    },
    ordersView: {
      title: 'My Orders & Live Status',
      subtitle: 'Order progress updates automatically when changed by the restaurant',
      newOrderBtn: 'New Order',
      emptyTitle: 'No past orders',
      emptyDesc: 'Once you place your first order, it will appear here with live tracking.',
      browseMenuBtn: 'Browse Menu',
      addressPrefix: 'Address:',
      notesPrefix: 'Notes:',
      totalPrefix: 'Total:',
      cancelling: 'Cancelling...',
      cancelOrder: 'Cancel Order',
      sendWhatsappBtn: 'Send on WhatsApp',
      accountTitle: 'My Account Details',
      signOut: 'Sign Out',
      nameLabel: 'Name',
      phoneLabel: 'Phone',
      defaultAddressLabel: 'Default Dakar Delivery Address',
      addressPlaceholder: 'District, street (e.g. Plateau / Almadies)',
      profileSaved: 'Delivery details saved successfully.',
      profileError: 'Unable to save details.',
      saving: 'Saving...',
      saveChanges: 'Save Changes',
    },
    about: {
      kicker: 'About complexe marhaba · Dakar, Senegal',
      title: 'Authentic culinary craft with Senegalese hospitality',
      p1: 'At complexe marhaba in Senegal, we source fresh cuts and authentic spices daily to deliver dishes faithful to timeless traditions right in Dakar.',
      p2: 'Our platform gives you live menu pricing, seamless cash or electronic checkout via Wave, Orange Money, or card, and real-time order tracking.',
      hoursLabel: 'Opening Hours (Dakar)',
      hoursValue: 'Daily 12:00 PM – 12:30 AM',
      statusOpenNow: 'Open now',
      statusClosedNow: 'Closed now',
      statusTempClosed: 'Temporarily closed',
      dailyPrefix: 'Daily',
      closedDay: 'Closed',
      paymentLabel: 'Payment Methods',
      paymentValue: 'Cash · Wave · Orange Money · Card',
      directLabel: 'Direct Ordering',
      directValue: 'Instant kitchen notifications',
    },
    admin: {
      panelTitle: 'Restaurant Admin Panel',
      tabNotifications: 'Live Notifications',
      tabOrders: 'Manage Orders',
      tabMeals: 'Meals & Pricing',
      tabHours: 'Working Hours',
      previewStorefront: 'Customer Storefront',
      signOut: 'Sign Out',
      kpiRevenue: 'Total Revenue',
      kpiActiveOrders: 'Active Orders',
      kpiUnreadAlerts: 'Unread Alerts',
      kpiAvailableMeals: 'Available Dishes',
      notifTitle: 'Incoming Order Notifications',
      notifSubtitle: 'Real-time alerts triggered immediately when customers place an order',
      markAllRead: 'Mark all as read',
      noNotifTitle: 'No notifications yet',
      noNotifDesc: 'New customer orders will appear here instantly with payment details.',
      statusRead: 'Read',
      statusNew: 'New',
      customerPrefix: 'Customer:',
      viewOrderBtn: 'View Order',
      markReadBtn: 'Mark Read',
      ordersTitle: 'Customer Orders Queue',
      ordersSubtitle: 'Update preparation stages and confirm cash collection',
      filterAll: 'All',
      noFilteredOrders: 'No orders in this status',
      statusLabel: 'Status:',
      addressLabel: 'Address:',
      notesLabel: 'Notes:',
      startPreparing: 'Start Preparing',
      markReady: 'Ready for Pickup',
      markDelivered: 'Mark Delivered',
      confirmCashPaid: 'Confirm Cash Collected',
      confirmElectronicPaid: 'Confirm Electronic Payment Received',
      cancelOrder: 'Cancel Order',
      mealsTitle: 'Menu & Price Management',
      mealsSubtitle: 'Add dishes, adjust prices inline, toggle availability, or delete items',
      searchMealsPlaceholder: 'Search dishes...',
      restoreDefaults: 'Restore Default Menu',
      restoring: 'Importing...',
      addMealBtn: 'Add New Dish',
      noMealsTitle: 'No dishes added yet',
      addFirstMeal: 'Add First Dish',
      loadReadyMenu: 'Load Starter Menu',
      colMeal: 'Dish',
      colCategory: 'Category',
      colPrice: 'Live Price (FCFA)',
      colStatus: 'Status',
      colActions: 'Actions',
      availableToggleOn: 'Available (click to pause)',
      availableToggleOff: 'Unavailable (click to enable)',
      confirmDelete: 'Confirm Delete',
      deleting: 'Deleting...',
      cancelBtn: 'Cancel',
      modalEditTitle: 'Edit Dish:',
      modalAddTitle: 'Add New Dish to Menu',
      fieldName: 'Dish Name',
      fieldDesc: 'Description',
      fieldCategory: 'Category',
      fieldPrice: 'Price (FCFA)',
      fieldPrep: 'Prep Time (minutes)',
      fieldCalories: 'Calories',
      fieldImage: 'Dish Image',
      fieldAvailable: 'Available for ordering',
      fieldFeatured: 'Featured dish',
      savingBtn: 'Saving...',
      saveEditsBtn: 'Save Changes',
      createMealBtn: 'Add Dish',
      imageModePreset: 'Preset',
      imageModeUpload: 'Upload Photo',
      imageModeUrl: 'Image URL',
      uploadPhotoBtn: 'Choose photo from device',
      uploadPhotoHint: 'Automatically compressed for fast loading (JPG / PNG / WebP)',
      imageUrlPlaceholder: 'https://example.com/photo.jpg',
      imagePreviewLabel: 'Image Preview',
      imageProcessing: 'Processing image...',
      imageTooLarge: 'Image is too large, please choose a smaller one.',
      imageInvalidFile: 'Please select a valid image file.',
      addCategoryBtn: 'New Category',
      categoriesSectionTitle: 'Menu Categories',
      categoryModalTitle: 'Add New Category',
      categoryNameLabel: 'Category Name',
      categoryNamePlaceholder: 'e.g. Drinks or Desserts',
      categoryNameFrLabel: 'French Name (optional)',
      categoryNameEnLabel: 'English Name (optional)',
      createCategoryBtn: 'Save Category',
      customCategoryBadge: 'Custom',
      deleteCategoryAria: 'Delete category',
      categoryInUseError: 'Cannot delete a category that still has dishes.',
      categoryNameError: 'Category name must be at least 2 characters.',
      hoursTitle: 'Opening Hours Management',
      hoursSubtitle: 'Configure daily opening/closing times and current restaurant status',
      hoursStatusLabel: 'Current Restaurant Status',
      hoursOpenMode: 'Open per weekly schedule',
      hoursTempClosedMode: 'Temporarily closed',
      hoursQuickApplyTitle: 'Quick Apply to All Days',
      hoursApplyAllBtn: 'Apply to All',
      hoursDayCol: 'Day',
      hoursStatusCol: 'Status',
      hoursOpenCol: 'Opens',
      hoursCloseCol: 'Closes',
      hoursDayOpen: 'Open',
      hoursDayClosed: 'Closed',
      hoursNoteLabel: 'Customer Note (optional)',
      hoursNotePlaceholder: 'e.g. Delivery available until midnight',
      hoursSaveBtn: 'Save Working Hours',
      hoursSavedSuccess: 'Working hours updated and live on the storefront.',
      hoursResetDefault: 'Reset default (12:00 – 00:30)',
      hoursSaveError: 'Failed to save working hours. Please check the entered times.',
      hoursInvalidTime: 'Please enter a valid time in HH:MM format.',
      editHoursBtn: 'Edit Working Hours',
      currentHoursPrefix: 'Hours:',
      whatsappPhoneLabel: 'Restaurant WhatsApp Number (with country code)',
      whatsappPhonePlaceholder: '+221770000000',
      whatsappPhoneHint: 'After checkout, customers get a direct button to send their full order summary to this WhatsApp number.',
      whatsappInvalidPhone: 'Please enter a valid WhatsApp phone number (e.g. +221771234567) or leave empty.',
      whatsappCustomerBtn: 'Message on WhatsApp',
      soundOn: 'Alert sound is on',
      soundOff: 'Tap to turn on new order sound',
      whatsappMissingBanner: 'No restaurant WhatsApp number is configured yet for order forwarding.',
      whatsappConfigureBtn: 'Set WhatsApp Number',
      errors: {
        nameMin: 'Dish name must be at least 2 characters.',
        descMin: 'Please enter a short dish description.',
        priceRange: 'Price must be greater than 0 and up to 500,000 FCFA.',
        prepRange: 'Prep time must be between 1 and 180 minutes.',
        caloriesRange: 'Calories must be between 0 and 5000.',
        saveFailed: 'Unable to save dish details.',
      },
    },
    toast: {
      openDashboard: 'Open Admin Panel',
      newOrderTitlePrefix: 'New order from',
      stopSound: 'Stop sound',
      dismiss: 'Close',
      readyForDelivery: 'Your order is ready and on its way soon',
      orderStatus: {
        pending: 'Your order is pending again',
        preparing: 'Your order was accepted and is being prepared',
        ready: 'Your order is ready for pickup',
        delivered: 'Your order was handed over, enjoy',
        cancelled: 'Your order was cancelled',
      },
    },
    footer: {
      rights: 'complexe marhaba — All rights reserved ©',
      adminLogin: 'Admin Panel Login',
    },
    adminGate: {
      portalTitle: 'complexe marhaba — Admin Portal',
      portalSubtitle: 'Standalone workspace for managing dishes, pricing, orders, and live kitchen notifications.',
      signInBtn: 'Admin Sign In',
      unauthorizedTitle: 'Restaurant Management Access Only',
      unauthorizedDesc: 'The signed-in account is a customer account without admin permissions. Please sign in with the authorized admin account.',
      switchAccountBtn: 'Switch Account',
      backToStorefrontBtn: 'Return to Customer Storefront',
    },
    authModal: {
      titleSignIn: 'Sign in with Email',
      titleSignUp: 'Create an Account',
      titleReset: 'Reset Password',
      subtitle: 'Sign in using your email address to access live menu pricing and track orders.',
      tabSignIn: 'Sign In',
      tabSignUp: 'Create Account',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Enter your full name',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: '••••••••',
      forgotPasswordBtn: 'Forgot password?',
      backToSignInBtn: 'Back to Sign In',
      submitSignIn: 'Sign In',
      submitSignUp: 'Create Account',
      submitReset: 'Send Reset Link',
      submitting: 'Processing...',
      orContinueWith: 'Or continue with',
      googleBtn: 'Continue with Google',
      closeAria: 'Close sign-in dialog',
      resetSentSuccess: 'A password reset link has been sent to your email address.',
      verificationTitle: 'Verify your email to place orders',
      verificationDesc: 'We sent a verification link to your inbox. Open the email, then click Verify to continue.',
      resendVerificationBtn: 'Resend Verification Email',
      verificationSentSuccess: 'Verification email sent successfully.',
      checkVerifiedBtn: "I've Verified — Continue",
      checkingVerification: 'Checking...',
      verificationStillPending: 'Your email is not verified yet. Please open the verification link in your inbox and try again.',
      errors: {
        missingName: 'Please enter your full name.',
        invalidEmail: 'Please enter a valid email address.',
        weakPassword: 'Password must be at least 6 characters long.',
        invalidCredentials: 'Incorrect email or password.',
        emailInUse: 'This email is already registered. Try signing in or resetting your password.',
        tooManyRequests: 'Too many attempts. Please wait a moment and try again.',
        providerDisabled: 'Email/Password sign-in is not yet enabled in Firebase Console.',
        generic: 'Unable to complete sign-in. Please check your details and try again.',
      },
    },
    loadingApp: 'Initializing complexe marhaba...',
    days: {
      sat: 'Saturday',
      sun: 'Sunday',
      mon: 'Monday',
      tue: 'Tuesday',
      wed: 'Wednesday',
      thu: 'Thursday',
      fri: 'Friday',
    },
    categories: {
      fast_food: 'Fast-Food',
      pizza: 'Pizza',
      tacos: 'Tacos',
      dibiterie: 'Dibiterie & Grills',
      grills: 'Charcoal Grills',
      mains: 'Main Courses',
      burgers: 'Marhaba Burgers',
      seafood: 'Seafood',
      appetizers: 'Appetizers',
      desserts: 'Oriental Desserts',
      drinks: 'Fresh Drinks',
    },
    orderStatuses: {
      pending: 'Pending',
      preparing: 'Preparing',
      ready: 'Ready',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    },
    paymentMethods: {
      cash: 'Cash on delivery',
      electronic: 'Electronic payment',
    },
    paymentStatuses: {
      pending_cash: 'Awaiting cash payment',
      pending_electronic: 'Electronic payment awaiting confirmation',
      paid_electronic: 'Paid electronically (confirmed)',
      paid_cash: 'Cash collected',
    },
    imagePresets: {
      '/src/assets/images/meal_truffle_burger_1795959140795.jpg': 'Burger / Sandwich',
      'svg:pizza': 'Pizza (Artwork)',
      'svg:tacos': 'Tacos (Artwork)',
      'svg:chawarma': 'Chawarma / Sandwich (Artwork)',
      'svg:fataya': 'Fataya (Artwork)',
      'svg:chicken': 'Roast Chicken / Dibi (Artwork)',
      '/src/assets/images/meal_mixed_grill_1795959140691.jpg': 'Grills & Skewers',
      '/src/assets/images/meal_mansaf_lamb_1795959140274.jpg': 'Lamb Dibi',
      '/src/assets/images/meal_salmon_quinoa_1795959141465.jpg': 'Fried Fish',
      '/src/assets/images/hero_restaurant_feast_1795959140579.jpg': 'Whole Chicken / Feast',
      '/src/assets/images/meal_kunafa_dessert_1795959142029.jpg': 'Pistachio Kunafa',
      'svg:appetizer': 'Artwork — Oriental Appetizers',
      'svg:drink': 'Artwork — Fresh Drinks',
      'svg:main': 'Artwork — Main Course',
    },
  },
};

export const SEED_MEAL_LOCALIZED: Record<
  string,
  Record<Language, { name: string; description: string }>
> = {
  'ff-burger-simple': {
    ar: { name: 'Burger Simple', description: 'شريحة لحم مشوية طازجة مع خس وطماطم وجبن وصلصة مرحبا في خبز البرجر الطري.' },
    fr: { name: 'Burger Simple', description: 'Steak haché grillé, laitue, tomate, fromage fondant et sauce maison en pain burger moelleux.' },
    en: { name: 'Burger Simple', description: 'Grilled beef patty with lettuce, tomato, cheese, and house sauce on a soft bun.' },
  },
  'ff-burger-royal': {
    ar: { name: 'Burger Royal', description: 'برجر ملكي مزدوج مع جبن شيدر ذائب وبيض وخضار طازجة وصلصة خاصة.' },
    fr: { name: 'Burger Royal', description: 'Burger généreux avec double garniture, cheddar fondant, œuf et crudités fraîches.' },
    en: { name: 'Burger Royal', description: 'Hearty royal burger with melted cheddar, fried egg, fresh vegetables, and house sauce.' },
  },
  'ff-king-burger': {
    ar: { name: 'King Burger', description: 'برجر كينغ فاخر بحجم كبير مع شريحتي لحم مشويتين وجبن مضاعف وصلصة خاصة.' },
    fr: { name: 'King Burger', description: 'Grand format avec double steak grillé, double fromage et sauce signature Marhaba.' },
    en: { name: 'King Burger', description: 'Oversized burger with double grilled beef patties, double cheese, and signature sauce.' },
  },
  'ff-chicken-burger': {
    ar: { name: 'Chiken Burger', description: 'فيليه دجاج مقرمش متبل بالأعشاب مع جبن وخس وصلصة الثوم في خبز البرجر.' },
    fr: { name: 'Chiken Burger', description: 'Filet de poulet croustillant mariné aux herbes, fromage, salade et sauce à l’ail.' },
    en: { name: 'Chiken Burger', description: 'Crispy herb-marinated chicken fillet with cheese, lettuce, and garlic sauce.' },
  },
  'ff-chawarma-simple': {
    ar: { name: 'Chawarma Simple', description: 'شاورما لحم متبل مشوي على السيخ مع بطاطا ومخللات وصلصة الثومية في خبز عربي.' },
    fr: { name: 'Chawarma Simple', description: 'Viande marinée rôtie à la broche, frites, cornichons et sauce à l’ail en pain libanais.' },
    en: { name: 'Chawarma Simple', description: 'Spit-roasted marinated beef with fries, pickles, and garlic sauce in flatbread.' },
  },
  'ff-chawarma-royal': {
    ar: { name: 'Chawarma Royal', description: 'شاورما رويال غنية باللحم المتبل والجبن الذائب والبطاطا والصلصة الخاصة.' },
    fr: { name: 'Chawarma Royal', description: 'Chawarma garni de viande marinée, fromage fondant, frites et sauce spéciale.' },
    en: { name: 'Chawarma Royal', description: 'Rich chawarma wrap loaded with seasoned meat, melted cheese, fries, and special sauce.' },
  },
  'ff-chawarma-poulet': {
    ar: { name: 'Chawarma Poulet', description: 'شاورما دجاج متبلة بالبهارات الشرقية والليمون مع صلصة الثوم في خبز محمص.' },
    fr: { name: 'Chawarma Poulet', description: 'Poulet mariné aux épices orientales et citron avec sauce à l’ail en pain grillé.' },
    en: { name: 'Chawarma Poulet', description: 'Oriental-spiced grilled chicken wrap with lemon and garlic sauce in toasted flatbread.' },
  },
  'ff-norvegienne-simple': {
    ar: { name: 'Norvégienne Simple', description: 'ساندويتش نورفيجيان كلاسيك محشو باللحم المتبل والخضار والصلصة.' },
    fr: { name: 'Norvégienne Simple', description: 'Pain norvégien garni de viande assaisonnée, crudités et sauce maison.' },
    en: { name: 'Norvégienne Simple', description: 'Classic stuffed sandwich with seasoned meat, fresh vegetables, and house sauce.' },
  },
  'ff-norvegienne-complet': {
    ar: { name: 'Norvégienne Complet', description: 'ساندويتش نورفيجيان كامل باللحم والجبن والبيض والبطاطا المقرمشة.' },
    fr: { name: 'Norvégienne Complet', description: 'Norvégienne complète avec viande, fromage, œuf et frites croustillantes.' },
    en: { name: 'Norvégienne Complet', description: 'Loaded sandwich with seasoned meat, cheese, egg, and crispy fries.' },
  },
  'ff-sandwich-viande': {
    ar: { name: 'Sandwich Viande', description: 'ساندويتش لحم متبل مشوي مع خضار طازجة وصلصة لذيذة في خبز فرنسي مقرمش.' },
    fr: { name: 'Sandwich Viande', description: 'Baguette fraîche garnie de viande grillée assaisonnée, salade et sauce.' },
    en: { name: 'Sandwich Viande', description: 'Fresh baguette filled with grilled seasoned beef, vegetables, and sauce.' },
  },
  'ff-sandwich-brochette-viande': {
    ar: { name: 'Sandwich Brochette Viande', description: 'ساندويتش أسياخ لحم مشوية على الفحم مع بصل وصلصة في باجيت طازج.' },
    fr: { name: 'Sandwich Brochette Viande', description: 'Brochette de viande grillée au charbon servie en baguette avec oignons et sauce.' },
    en: { name: 'Sandwich Brochette Viande', description: 'Charcoal-grilled beef skewers served in a crisp baguette with onions and sauce.' },
  },
  'ff-sandwich-poulet': {
    ar: { name: 'Sandwich Poulet', description: 'ساندويتش دجاج متبل ومشوي مع خس وطماطم وصلصة خفيفة.' },
    fr: { name: 'Sandwich Poulet', description: 'Poulet grillé émincé avec laitue, tomate et sauce légère en pain baguette.' },
    en: { name: 'Sandwich Poulet', description: 'Grilled seasoned chicken with lettuce, tomato, and house dressing.' },
  },
  'ff-sandwich-brochette-poulet': {
    ar: { name: 'Sandwich Brochette Poulet', description: 'ساندويتش بروشيت دجاج مشوي على الفحم بتتبيلة الليمون والأعشاب.' },
    fr: { name: 'Sandwich Brochette Poulet', description: 'Brochette de poulet grillée au citron et fines herbes en baguette fraîche.' },
    en: { name: 'Sandwich Brochette Poulet', description: 'Charcoal-grilled lemon-herb chicken skewers in a fresh baguette.' },
  },
  'ff-fataya-simple': {
    ar: { name: 'Fataya Simple', description: 'فطايا سنغالية مقرمشة محشوة باللحم المتبل وتقدم ساخنة.' },
    fr: { name: 'Fataya Simple', description: 'Chausson sénégalais doré et croustillant farci à la viande épicée.' },
    en: { name: 'Fataya Simple', description: 'Golden crispy Senegalese pastry filled with seasoned minced beef.' },
  },
  'ff-fataya-complet': {
    ar: { name: 'Fataya Complet', description: 'فطايا كاملة محشوة باللحم والبيض وصلصة خاصة حارة أو خفيفة.' },
    fr: { name: 'Fataya Complet', description: 'Fataya complète garnie de viande hachée, œuf et sauce pimentée ou douce.' },
    en: { name: 'Fataya Complet', description: 'Hearty Senegalese pastry filled with seasoned beef, egg, and house sauce.' },
  },
  'pizza-margarita-pm': {
    ar: { name: 'Pizza Margarita (PM)', description: 'بيتزا مارغريتا حجم صغير (PM) بصلصة الطماطم الإيطالية والموزاريلا.' },
    fr: { name: 'Pizza Margarita (PM)', description: 'Petit modèle — sauce tomate maison, mozzarella fondante et origan.' },
    en: { name: 'Pizza Margarita (PM)', description: 'Small size — classic tomato sauce, melted mozzarella, and oregano.' },
  },
  'pizza-margarita-mm': {
    ar: { name: 'Pizza Margarita (MM)', description: 'بيتزا مارغريتا حجم وسط (MM) بصلصة الطماطم وجبن الموزاريلا الذائب.' },
    fr: { name: 'Pizza Margarita (MM)', description: 'Moyen modèle — sauce tomate maison, mozzarella fondante et olives.' },
    en: { name: 'Pizza Margarita (MM)', description: 'Medium size — classic tomato sauce, melted mozzarella, and olives.' },
  },
  'pizza-margarita-gm': {
    ar: { name: 'Pizza Margarita (GM)', description: 'بيتزا مارغريتا حجم كبير (GM) مثالية للمشاركة مع جبن موزاريلا غني.' },
    fr: { name: 'Pizza Margarita (GM)', description: 'Grand modèle à partager — sauce tomate, généreuse mozzarella et origan.' },
    en: { name: 'Pizza Margarita (GM)', description: 'Large sharing pizza with tomato sauce, rich mozzarella, and oregano.' },
  },
  'pizza-orientale-pm': {
    ar: { name: 'Pizza Orientale (PM)', description: 'بيتزا شرقية حجم صغير (PM) باللحم المتبل والفلفل الملون والموزاريلا.' },
    fr: { name: 'Pizza Orientale (PM)', description: 'Petit modèle — viande épicée, poivrons, oignons et mozzarella.' },
    en: { name: 'Pizza Orientale (PM)', description: 'Small size — spiced meat, bell peppers, onions, and mozzarella.' },
  },
  'pizza-orientale-mm': {
    ar: { name: 'Pizza Orientale (MM)', description: 'بيتزا شرقية حجم وسط (MM) غنية باللحم المتبل والفلفل والزيتون.' },
    fr: { name: 'Pizza Orientale (MM)', description: 'Moyen modèle — viande épicée, poivrons, olives et mozzarella.' },
    en: { name: 'Pizza Orientale (MM)', description: 'Medium size — spiced meat, peppers, olives, and mozzarella.' },
  },
  'pizza-orientale-gm': {
    ar: { name: 'Pizza Orientale (GM)', description: 'بيتزا شرقية حجم كبير (GM) بنكهات التوابل الشرقية واللحم والجبن.' },
    fr: { name: 'Pizza Orientale (GM)', description: 'Grand modèle — généreuse garniture orientale, épices et mozzarella.' },
    en: { name: 'Pizza Orientale (GM)', description: 'Large size — generous spiced meat topping, peppers, and mozzarella.' },
  },
  'pizza-reine-pm': {
    ar: { name: 'Pizza Reine (PM)', description: 'بيتزا رين حجم صغير (PM) بالفطر الطازج واللحم المدخن والموزاريلا.' },
    fr: { name: 'Pizza Reine (PM)', description: 'Petit modèle — sauce tomate, champignons, jambon halal et mozzarella.' },
    en: { name: 'Pizza Reine (PM)', description: 'Small size — tomato sauce, mushrooms, halal turkey ham, and mozzarella.' },
  },
  'pizza-reine-mm': {
    ar: { name: 'Pizza Reine (MM)', description: 'بيتزا رين حجم وسط (MM) بصلصة الطماطم والفطر والجبن الذائب.' },
    fr: { name: 'Pizza Reine (MM)', description: 'Moyen modèle — sauce tomate, champignons, jambon halal et mozzarella.' },
    en: { name: 'Pizza Reine (MM)', description: 'Medium size — tomato sauce, mushrooms, halal turkey ham, and mozzarella.' },
  },
  'pizza-reine-gm': {
    ar: { name: 'Pizza Reine (GM)', description: 'بيتزا رين حجم كبير (GM) محضرة بعجينة طازجة وموزاريلا وفطر.' },
    fr: { name: 'Pizza Reine (GM)', description: 'Grand modèle — pâte fraîche, champignons, jambon halal et mozzarella.' },
    en: { name: 'Pizza Reine (GM)', description: 'Large size — fresh crust, mushrooms, halal turkey ham, and mozzarella.' },
  },
  'pizza-poulet-pm': {
    ar: { name: 'Pizza Poulet (PM)', description: 'بيتزا دجاج حجم صغير (PM) بقطع الدجاج المشوي والفلفل والموزاريلا.' },
    fr: { name: 'Pizza Poulet (PM)', description: 'Petit modèle — morceaux de poulet grillé, poivrons et mozzarella.' },
    en: { name: 'Pizza Poulet (PM)', description: 'Small size — grilled chicken pieces, peppers, and mozzarella.' },
  },
  'pizza-poulet-mm': {
    ar: { name: 'Pizza Poulet (MM)', description: 'بيتزا دجاج حجم وسط (MM) بالدجاج المتبل والزيتون وجبن الموزاريلا.' },
    fr: { name: 'Pizza Poulet (MM)', description: 'Moyen modèle — poulet mariné, olives et fromage mozzarella.' },
    en: { name: 'Pizza Poulet (MM)', description: 'Medium size — marinated chicken, olives, and melted mozzarella.' },
  },
  'pizza-poulet-gm': {
    ar: { name: 'Pizza Poulet (GM)', description: 'بيتزا دجاج حجم كبير (GM) غنية بقطع الدجاج المشوي والجبن الفاخر.' },
    fr: { name: 'Pizza Poulet (GM)', description: 'Grand modèle — généreux poulet rôti, poivrons et mozzarella.' },
    en: { name: 'Pizza Poulet (GM)', description: 'Large size — loaded with roasted chicken, peppers, and mozzarella.' },
  },
  'pizza-fruit-de-mer-mm': {
    ar: { name: 'Pizza Fruit de mer (MM)', description: 'بيتزا ثمار البحر حجم وسط (MM) بالروبيان والكلمار الطازج والموزاريلا.' },
    fr: { name: 'Pizza Fruit de mer (MM)', description: 'Moyen modèle — crevettes, calamars frais, ail et mozzarella.' },
    en: { name: 'Pizza Fruit de mer (MM)', description: 'Medium size — fresh shrimp, calamari, herbs, and mozzarella.' },
  },
  'pizza-fruit-de-mer-gm': {
    ar: { name: 'Pizza Fruit de mer (GM)', description: 'بيتزا ثمار البحر حجم كبير (GM) غنية بالمأكولات البحرية الطازجة.' },
    fr: { name: 'Pizza Fruit de mer (GM)', description: 'Grand modèle — fruits de mer frais, persillade et mozzarella.' },
    en: { name: 'Pizza Fruit de mer (GM)', description: 'Large size — rich medley of fresh seafood and melted mozzarella.' },
  },
  'pizza-chawarma-mm': {
    ar: { name: 'Pizza Chawarma (MM)', description: 'بيتزا شاورما حجم وسط (MM) بقطع الشاورما المتبلة والموزاريلا.' },
    fr: { name: 'Pizza Chawarma (MM)', description: 'Moyen modèle — viande chawarma épicée, sauce blanche et mozzarella.' },
    en: { name: 'Pizza Chawarma (MM)', description: 'Medium size — spiced chawarma strips, garlic drizzle, and mozzarella.' },
  },
  'pizza-chawarma-gm': {
    ar: { name: 'Pizza Chawarma (GM)', description: 'بيتزا شاورما حجم كبير (GM) محملة بشرائح الشاورما والجبن الذائب.' },
    fr: { name: 'Pizza Chawarma (GM)', description: 'Grand modèle — généreuse garniture chawarma et mozzarella fondante.' },
    en: { name: 'Pizza Chawarma (GM)', description: 'Large size — generously topped with chawarma meat and mozzarella.' },
  },
  'tacos-jambon': {
    ar: { name: 'Tacos Jambon', description: 'تاكوس محمص محشو بالجامبون الحلال والبطاطا المقلية وصلصة الجبن.' },
    fr: { name: 'Tacos Jambon', description: 'Tortilla grillée garnie de jambon halal, frites et sauce fromagère.' },
    en: { name: 'Tacos Jambon', description: 'Pressed tortilla filled with halal ham, fries, and creamy cheese sauce.' },
  },
  'tacos-viande': {
    ar: { name: 'Tacos Viande', description: 'تاكوس باللحم المفروم المتبل والبطاطا المقلية وصلصة الجبن الساخنة.' },
    fr: { name: 'Tacos Viande', description: 'Tortilla grillée à la viande hachée, frites et sauce fromagère chaude.' },
    en: { name: 'Tacos Viande', description: 'Grilled French tacos stuffed with seasoned beef, fries, and cheese sauce.' },
  },
  'tacos-poulet': {
    ar: { name: 'Tacos Poulet', description: 'تاكوس بقطع الدجاج المتبل والبطاطا المقلية وصلصة الجبن الذائب.' },
    fr: { name: 'Tacos Poulet', description: 'Tortilla grillée au poulet mariné, frites et sauce fromagère.' },
    en: { name: 'Tacos Poulet', description: 'Grilled French tacos filled with marinated chicken, fries, and cheese sauce.' },
  },
  'tacos-mixte': {
    ar: { name: 'Tacos Mixte', description: 'تاكوس ميكست يجمع بين اللحم والدجاج مع بطاطا مقرمشة وصلصة الجبن.' },
    fr: { name: 'Tacos Mixte', description: 'Duo viande et poulet avec frites croustillantes et sauce fromagère.' },
    en: { name: 'Tacos Mixte', description: 'Combo beef and chicken French tacos with crispy fries and cheese sauce.' },
  },
  'tacos-pilon-pane': {
    ar: { name: 'Pilon Pané', description: 'أفخاذ دجاج مقرمشة مقلية بتتبيلة الباني الذهبية تقدم ساخنة.' },
    fr: { name: 'Pilon Pané', description: 'Pilons de poulet croustillants panés et dorés servis bien chauds.' },
    en: { name: 'Pilon Pané', description: 'Golden crispy breaded chicken drumsticks served piping hot.' },
  },
  'tacos-cuisse': {
    ar: { name: 'Cuisse', description: 'فخذ دجاج مشوي أو مقرمش بتتبيلة مرحبا مع بطاطا وصلصة.' },
    fr: { name: 'Cuisse', description: 'Cuisse de poulet rôtie ou panée assaisonnée avec sauce maison.' },
    en: { name: 'Cuisse', description: 'Seasoned roasted or crispy chicken leg served with house sauce.' },
  },
  'dibi-poulet-entier': {
    ar: { name: 'Dibi Poulet entier', description: 'دجاج كامل مشوي على طريقة الديبيتيري السنغالية مع البصل المتبل والخردل.' },
    fr: { name: 'Dibi Poulet entier', description: 'Poulet entier grillé à la façon dibiterie avec oignons marinés et moutarde.' },
    en: { name: 'Dibi Poulet entier', description: 'Whole charcoal-grilled Senegalese-style chicken with spiced onions and mustard.' },
  },
  'dibi-demi-poulet': {
    ar: { name: 'Dibi Demi Poulet', description: 'نصف دجاجة مشوية على طريقة الديبي مع البصل والبهارات السنغالية.' },
    fr: { name: 'Dibi Demi Poulet', description: 'Demi-poulet grillé façon dibi servi avec oignons confits et épices.' },
    en: { name: 'Dibi Demi Poulet', description: 'Half charcoal-grilled chicken dibi with seasoned onions and spices.' },
  },
  'dibi-agneau-demi': {
    ar: { name: 'Dibi Agneau (1/2)', description: 'ديبي لحم ضأن طري مشوي على الفحم مع بصل متبل وصلصة الموطارد.' },
    fr: { name: 'Dibi Agneau (1/2)', description: 'Agneau tendre grillé au feu de bois avec oignons marinés et moutarde.' },
    en: { name: 'Dibi Agneau (1/2)', description: 'Charcoal-grilled tender lamb dibi with spiced onions and mustard sauce.' },
  },
  'dibi-agneau-entier': {
    ar: { name: 'Dibi Agneau (Grand)', description: 'ديبي لحم ضأن مشوي على الفحم (حصة كاملة) مع بصل وخبز وتوابل سنغالية.' },
    fr: { name: 'Dibi Agneau (Grand)', description: 'Grande portion d’agneau grillé au charbon façon dibiterie sénégalaise.' },
    en: { name: 'Dibi Agneau (Grand)', description: 'Full large portion of charcoal-grilled lamb dibi with spiced onions.' },
  },
  'dibi-rotisserie-poulet-entier': {
    ar: { name: 'Poulet entier', description: 'دجاجة كاملة محمرة ومشوية بعناية تقدم مع مرفقات وصلصة خاصة.' },
    fr: { name: 'Poulet entier', description: 'Poulet entier rôti doré et juteux servi avec accompagnement et sauce.' },
    en: { name: 'Poulet entier', description: 'Golden juicy whole roasted chicken served with sides and house sauce.' },
  },
  'dibi-rotisserie-demi-poulet': {
    ar: { name: 'Demi Poulet', description: 'نصف دجاجة محمرة طازجة متبلة بالأعشاب وتقدم ساخنة.' },
    fr: { name: 'Demi Poulet', description: 'Demi-poulet rôti aux herbes servi chaud avec sa sauce.' },
    en: { name: 'Demi Poulet', description: 'Fresh herb-roasted half chicken served hot with house sauce.' },
  },
  'dibi-brochette-boeuf': {
    ar: { name: 'Brochette Boeuf', description: 'أسياخ لحم بقري مشوية على الفحم بتتبيلة لذيذة مع بصل بالسماق.' },
    fr: { name: 'Brochette Boeuf', description: 'Brochettes de bœuf marinées grillées au feu de bois.' },
    en: { name: 'Brochette Boeuf', description: 'Marinated beef skewers grilled over charcoal.' },
  },
  'dibi-brochette-viande': {
    ar: { name: 'Brochette Viande', description: 'أسياخ لحم ضأن مشوية على الجمر مع توابل أصيلة.' },
    fr: { name: 'Brochette Viande', description: 'Brochettes de viande tendre grillées sur braise avec épices.' },
    en: { name: 'Brochette Viande', description: 'Tender charcoal-grilled meat skewers with house spices.' },
  },
  'dibi-brochette-poulet': {
    ar: { name: 'Brochette Poulet', description: 'أسياخ صدور دجاج متبلة بالليمون والثوم مشوية على الفحم.' },
    fr: { name: 'Brochette Poulet', description: 'Brochettes de poulet marinées au citron et ail grillées au charbon.' },
    en: { name: 'Brochette Poulet', description: 'Lemon-garlic marinated chicken skewers grilled over charcoal.' },
  },
  'dibi-poisson-frit-moyen': {
    ar: { name: 'Poisson Frit (Moyen)', description: 'سمك طازج مقلي مقرمش بتتبيلة سنغالية مع ليمون وبصل وصلصة.' },
    fr: { name: 'Poisson Frit (Moyen)', description: 'Poisson entier frit croustillant mariné aux épices et citron.' },
    en: { name: 'Poisson Frit (Moyen)', description: 'Crispy whole fried fish seasoned with Senegalese spices and lemon.' },
  },
  'dibi-poisson-frit-grand': {
    ar: { name: 'Poisson Frit (Grand)', description: 'سمك طازج مقلي حجم كبير متبل بالليمون والأعشاب.' },
    fr: { name: 'Poisson Frit (Grand)', description: 'Grand poisson frais frit doré servi avec oignons, citron et sauce.' },
    en: { name: 'Poisson Frit (Grand)', description: 'Large crispy whole fried fish served with spiced onions and lemon.' },
  },
};

export function getLocalizedMealText(
  mealId: string,
  fallbackName: string,
  fallbackDesc: string,
  lang: Language,
): { name: string; description: string } {
  const entry = SEED_MEAL_LOCALIZED[mealId];
  if (entry) {
    return {
      name: fallbackName || entry.fr.name,
      description: entry[lang].description,
    };
  }

  const normalizedName = fallbackName.trim();
  if (normalizedName) {
    for (const item of Object.values(SEED_MEAL_LOCALIZED)) {
      if (
        item.ar.name === normalizedName ||
        item.fr.name === normalizedName ||
        item.en.name === normalizedName
      ) {
        return {
          name: fallbackName,
          description: item[lang].description,
        };
      }
    }
  }

  return { name: fallbackName, description: fallbackDesc };
}

export function getCategoryLabel(
  categoryId: string,
  lang: Language,
  customCategories: MenuCategory[] = [],
): string {
  const custom = customCategories.find((c) => c.id === categoryId);
  if (custom) {
    if (lang === 'fr') return custom.nameFr?.trim() || custom.name;
    if (lang === 'en') return custom.nameEn?.trim() || custom.name;
    return custom.name;
  }
  const builtIn = (TRANSLATIONS[lang].categories as Record<string, string>)[categoryId];
  return builtIn || categoryId;
}
