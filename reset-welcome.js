// Quick script to reset welcome screen status
// Run this to see the welcome tutorial again

const AsyncStorage = require('@react-native-async-storage/async-storage').default;

console.log("This script helps reset the welcome screen.");
console.log("\nTo reset and see the welcome tutorial again:");
console.log("1. Add this code to your app temporarily:");
console.log("\n  import AsyncStorage from '@react-native-async-storage/async-storage';");
console.log("  ");
console.log("  // Put this in a button or useEffect");
console.log("  await AsyncStorage.removeItem('@zakatify_welcome_completed');");
console.log("  console.log('Welcome screen reset!');");
console.log("\n2. Or use the Vibecode app's Settings to clear app data");
console.log("\n3. Alternatively, uninstall and reinstall the app");
