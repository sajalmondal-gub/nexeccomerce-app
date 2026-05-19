export const translations = {
  en: {
    // Navigation
    home: 'Home',
    categories: 'Categories',
    cart: 'Cart',
    profile: 'Profile',
    
    // Auth
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    
    // Products
    add_to_cart: 'Add to Cart',
    buy_now: 'Buy Now',
    out_of_stock: 'Out of Stock',
    price: 'Price',
    description: 'Description',
    
    // Profile
    account_settings: 'Account Settings',
    language: 'Language',
    english: 'English',
    bangla: 'Bangla',
    dark_mode: 'Dark Mode',
    
    // Miscellaneous
    search: 'Search...',
    no_results: 'No results found.',
  },
  bn: {
    // Navigation
    home: 'হোম',
    categories: 'ক্যাটাগরি',
    cart: 'কার্ট',
    profile: 'প্রোফাইল',
    
    // Auth
    login: 'লগইন',
    register: 'রেজিস্টার',
    logout: 'লগআউট',
    
    // Products
    add_to_cart: 'কার্টে যোগ করুন',
    buy_now: 'এখন কিনুন',
    out_of_stock: 'স্টক আউট',
    price: 'দাম',
    description: 'বিবরণ',
    
    // Profile
    account_settings: 'অ্যাকাউন্ট সেটিংস',
    language: 'ভাষা',
    english: 'ইংরেজি',
    bangla: 'বাংলা',
    dark_mode: 'ডার্ক মোড',
    
    // Miscellaneous
    search: 'অনুসন্ধান করুন...',
    no_results: 'কোন ফলাফল পাওয়া যায়নি.',
  }
};

export type TranslationKey = keyof typeof translations.en;
