import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Alert,
  KeyboardAvoidingView,
  StatusBar,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { SafeAreaView } from 'react-native-safe-area-context';

// Desktop User-Agent
const DESKTOP_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export default function DeskBrowse() {
  const [url, setUrl] = useState('https://hrms.superworks.com');
  const [currentUrl, setCurrentUrl] = useState('https://hrms.superworks.com');
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cachedLocation, setCachedLocation] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: number;
  } | null>(null);
  const [debugMode, setDebugMode] = useState(false);
  
  const webViewRef = useRef<WebView>(null);

  // Request location permissions and pre-warm GPS on app launch
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.log('Location permission denied');
          return;
        }

        // Get initial location with balanced accuracy (fast: 3-10s)
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        
        setCachedLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          accuracy: loc.coords.accuracy || 10,
          timestamp: loc.timestamp,
        });

        // Watch position updates every 30 seconds
        Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 30000,
            distanceInterval: 0,
          },
          (newLoc) => {
            setCachedLocation({
              latitude: newLoc.coords.latitude,
              longitude: newLoc.coords.longitude,
              accuracy: newLoc.coords.accuracy || 10,
              timestamp: newLoc.timestamp,
            });
          }
        );
      } catch (error) {
        console.error('Location error:', error);
      }
    })();
  }, []);

  // Desktop spoofing script - runs before page content loads
  const getSpoofScript = () => {
    const locationScript = cachedLocation
      ? `
    // GPS Location Injection
    if (navigator.geolocation) {
      var _loc = { 
        coords: { 
          latitude: ${cachedLocation.latitude}, 
          longitude: ${cachedLocation.longitude}, 
          accuracy: ${cachedLocation.accuracy},
          altitude: null, 
          altitudeAccuracy: null, 
          heading: null, 
          speed: null 
        }, 
        timestamp: ${cachedLocation.timestamp}
      };
      navigator.geolocation.getCurrentPosition = function(ok) { 
        setTimeout(function(){ ok(_loc); }, 50); 
      };
      navigator.geolocation.watchPosition = function(ok) { 
        setTimeout(function(){ ok(_loc); }, 50); 
        return 1; 
      };
    }
    `
      : '';

    return `
(function() {
  'use strict';
  
  var UA = '${DESKTOP_UA}';
  
  // Navigator spoofing
  try { Object.defineProperty(Navigator.prototype, 'userAgent', { get: () => UA, configurable: true }); } catch(e) {}
  try { Object.defineProperty(Navigator.prototype, 'platform', { get: () => 'Win32', configurable: true }); } catch(e) {}
  try { Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => 0, configurable: true }); } catch(e) {}
  try { Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 8, configurable: true }); } catch(e) {}
  try { Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 8, configurable: true }); } catch(e) {}
  try { Object.defineProperty(Navigator.prototype, 'vendor', { get: () => 'Google Inc.', configurable: true }); } catch(e) {}
  
  // userAgentData (Client Hints API)
  try {
    Object.defineProperty(Navigator.prototype, 'userAgentData', {
      get: () => ({
        mobile: false,
        platform: 'Windows',
        brands: [
          { brand: 'Google Chrome', version: '120' },
          { brand: 'Chromium', version: '120' },
          { brand: 'Not-A.Brand', version: '99' }
        ],
        getHighEntropyValues: () => Promise.resolve({
          mobile: false, 
          platform: 'Windows', 
          architecture: 'x86',
          bitness: '64', 
          model: '', 
          platformVersion: '15.0.0',
          uaFullVersion: '120.0.6099.130', 
          wow64: false
        })
      }),
      configurable: true
    });
  } catch(e) {}
  
  // Touch removal
  try { delete window.ontouchstart; } catch(e) {}
  try { delete window.ontouchend; } catch(e) {}
  try { delete window.ontouchmove; } catch(e) {}
  try { window.TouchEvent = undefined; } catch(e) {}
  try { delete window.orientation; } catch(e) {}

  // Screen dimensions (JS layer - native layer handles CSS)
  // Window dimensions
  try { Object.defineProperty(window, 'innerWidth',  { get: () => 1920, configurable: false }); } catch(e) {}
  try { Object.defineProperty(window, 'innerHeight', { get: () => 1080, configurable: false }); } catch(e) {}
  try { Object.defineProperty(window, 'outerWidth',  { get: () => 1920, configurable: false }); } catch(e) {}
  try { Object.defineProperty(window, 'outerHeight', { get: () => 1080, configurable: false }); } catch(e) {}
  
  // Screen dimensions - ALL properties
  try { Object.defineProperty(screen, 'width',       { get: () => 1920, configurable: false }); } catch(e) {}
  try { Object.defineProperty(screen, 'height',      { get: () => 1080, configurable: false }); } catch(e) {}
  try { Object.defineProperty(screen, 'availWidth',  { get: () => 1920, configurable: false }); } catch(e) {}
  try { Object.defineProperty(screen, 'availHeight', { get: () => 1040, configurable: false }); } catch(e) {}
  try { Object.defineProperty(screen, 'colorDepth',  { get: () => 24, configurable: false }); } catch(e) {}
  try { Object.defineProperty(screen, 'pixelDepth',  { get: () => 24, configurable: false }); } catch(e) {}
  
  // Visual Viewport API
  if (window.visualViewport) {
    try { Object.defineProperty(window.visualViewport, 'width',  { get: () => 1920, configurable: false }); } catch(e) {}
    try { Object.defineProperty(window.visualViewport, 'height', { get: () => 1080, configurable: false }); } catch(e) {}
    try { Object.defineProperty(window.visualViewport, 'scale',  { get: () => 1, configurable: false }); } catch(e) {}
  }
  
  // Device pixel ratio
  try { Object.defineProperty(window, 'devicePixelRatio', { get: () => 1, configurable: false }); } catch(e) {}
  
  // Prevent resize events that might re-check dimensions
  window.addEventListener('resize', function(e) { e.stopImmediatePropagation(); }, true);

  // matchMedia (for React hooks that call this in JS)
  var _mq = window.matchMedia.bind(window);
  window.matchMedia = function(q) {
    var ql = (q||'').replace(/\\s/g,'').toLowerCase();
    var falsy = ['pointer:coarse','hover:none','any-pointer:coarse',
                 'max-width:768','max-width:767','max-width:480',
                 'orientation:portrait','any-hover:none'];
    var truthy = ['pointer:fine','hover:hover','any-pointer:fine',
                  'min-width:1024','min-width:1280','min-width:769'];
    var stub = function(m) {
      return { matches: m, media: q, onchange: null,
               addEventListener: function(){}, removeEventListener: function(){},
               addListener: function(){}, removeListener: function(){},
               dispatchEvent: function(){ return true; } };
    };
    for (var i=0; i<falsy.length; i++) if (ql.indexOf(falsy[i])!==-1) return stub(false);
    for (var j=0; j<truthy.length; j++) if (ql.indexOf(truthy[j])!==-1) return stub(true);
    try { return _mq(q); } catch(e) { return stub(false); }
  };

  // Connection
  try {
    Object.defineProperty(Navigator.prototype, 'connection', {
      get: () => ({ 
        type: 'ethernet', 
        effectiveType: '4g', 
        downlink: 100,
        rtt: 50, 
        saveData: false, 
        onchange: null,
        addEventListener: ()=>{}, 
        removeEventListener: ()=>{} 
      }),
      configurable: true
    });
  } catch(e) {}

  ${locationScript}

  // ============================================================
  // DeskBrowse Reveal Engine
  // Many HRMS pages keep the clock-in / punch control in the DOM
  // but hide or disable it on mobile (display:none, hidden attr,
  // disabled attr, .mobile-hide classes, etc). This finds those
  // controls by their text/label and force-shows + re-enables them.
  // It only un-hides; it never hides anything.
  // ============================================================
  (function() {
    var KW = /(clock\\s*-?\\s*(in|out))|punch|(check\\s*-?\\s*(in|out))|web\\s*clock|mark\\s+attendance|attendance/i;

    function reveal(el) {
      if (!el || !el.style) return;
      try {
        if (el.hasAttribute && el.hasAttribute('disabled')) el.removeAttribute('disabled');
        if (el.hasAttribute && el.hasAttribute('hidden')) el.removeAttribute('hidden');
        try { el.disabled = false; } catch (e) {}
        if (el.getAttribute && el.getAttribute('aria-hidden') === 'true') el.setAttribute('aria-hidden', 'false');
        var cs = window.getComputedStyle(el);
        if (cs && cs.display === 'none') el.style.setProperty('display', 'inline-flex', 'important');
        if (cs && cs.visibility === 'hidden') el.style.setProperty('visibility', 'visible', 'important');
        if (cs && parseFloat(cs.opacity) === 0) el.style.setProperty('opacity', '1', 'important');
        if (cs && cs.pointerEvents === 'none') el.style.setProperty('pointer-events', 'auto', 'important');
      } catch (e) {}
    }

    function scan() {
      try {
        var nodes = document.querySelectorAll(
          'button, a, [role="button"], input[type="button"], input[type="submit"], span, div, li'
        );
        for (var i = 0; i < nodes.length; i++) {
          var el = nodes[i];
          var label = (el.textContent || '') + ' ' +
            ((el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title'))) || '') + ' ' +
            (el.value || '');
          // Only target leaf-ish controls so we don't reveal whole containers.
          if (KW.test(label) && el.children && el.children.length < 5) {
            reveal(el);
            var p = el;
            for (var d = 0; d < 5 && p; d++) { reveal(p); p = p.parentElement; }
          }
        }
      } catch (e) {}
    }

    function boot() {
      scan();
      var n = 0;
      var iv = setInterval(function () { scan(); if (++n > 40) clearInterval(iv); }, 1500);
      try {
        new MutationObserver(function () { scan(); })
          .observe(document.documentElement, { childList: true, subtree: true });
      } catch (e) {}
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  })();

  true;
})();
    `;
  };

  // Debug script to verify spoofing
  const debugScript = `
(function() {
  var r = {
    '=== WINDOW ===': '---',
    'window.innerWidth': window.innerWidth,
    'window.innerHeight': window.innerHeight,
    'window.outerWidth': window.outerWidth,
    'window.outerHeight': window.outerHeight,
    '=== SCREEN ===': '---',
    'screen.width': screen.width,
    'screen.height': screen.height,
    'screen.availWidth': screen.availWidth,
    'screen.availHeight': screen.availHeight,
    '=== MEDIA QUERIES (KEY) ===': '---',
    'max-width:768px': window.matchMedia('(max-width:768px)').matches,
    'max-width:1024px': window.matchMedia('(max-width:1024px)').matches,
    'min-width:1025px': window.matchMedia('(min-width:1025px)').matches,
    '=== DETECTION ===': '---',
    'pointer:coarse': window.matchMedia('(pointer:coarse)').matches,
    'pointer:fine': window.matchMedia('(pointer:fine)').matches,
    'maxTouchPoints': navigator.maxTouchPoints,
    'ontouchstart': 'ontouchstart' in window,
    'platform': navigator.platform,
    '=== CLIENT HINTS ===': '---',
    'uaData.mobile': (navigator.userAgentData ? navigator.userAgentData.mobile : 'n/a'),
    'uaData.platform': (navigator.userAgentData ? navigator.userAgentData.platform : 'n/a'),
    '=== CLOCK-IN CONTROLS ===': '---',
    'candidates_found': (function(){
      try {
        var re = /(clock\\s*-?\\s*(in|out))|punch|(check\\s*-?\\s*(in|out))|web\\s*clock|attendance/i;
        var n = document.querySelectorAll('button,a,[role="button"],input[type=button],input[type=submit]');
        var c = 0, hidden = 0;
        for (var i=0;i<n.length;i++){
          var t = (n[i].textContent||'') + ' ' + (n[i].value||'') + ' ' + ((n[i].getAttribute&&n[i].getAttribute('aria-label'))||'');
          if (re.test(t)){ c++; var cs=getComputedStyle(n[i]); if(cs.display==='none'||cs.visibility==='hidden'||n[i].disabled) hidden++; }
        }
        return c + ' (still hidden/disabled: ' + hidden + ')';
      } catch(e){ return 'err:'+e.message; }
    })(),
    '=== USER AGENT ===': '---',
    'UA (first 50)': navigator.userAgent.substring(0,50)
  };
  var msg = '';
  for (var k in r) {
    msg += k + ': ' + r[k] + '\\n';
  }
  window.ReactNativeWebView.postMessage(msg);
})();
  `;

  const handleNavigationStateChange = (navState: any) => {
    setCanGoBack(navState.canGoBack);
    setCanGoForward(navState.canGoForward);
    setCurrentUrl(navState.url);
  };

  const handleLoadStart = () => {
    setLoading(true);
  };

  const handleLoadEnd = () => {
    setLoading(false);
  };

  const handleGo = () => {
    let finalUrl = url.trim();
    if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
      finalUrl = 'https://' + finalUrl;
    }
    setCurrentUrl(finalUrl);
    setUrl(finalUrl);
  };

  const handleRefresh = () => {
    webViewRef.current?.reload();
  };

  const handleBack = () => {
    if (canGoBack) {
      webViewRef.current?.goBack();
    }
  };

  const handleForward = () => {
    if (canGoForward) {
      webViewRef.current?.goForward();
    }
  };

  const handleDebug = () => {
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript(debugScript);
    }
  };

  const handleMessage = (event: any) => {
    try {
      const data = event.nativeEvent.data;
      Alert.alert(
        'Desktop Spoofing Status',
        data,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Message parse error:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" />
      
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Address Bar */}
        <View style={styles.header}>
          <View style={styles.addressBar}>
            <TextInput
              style={styles.input}
              value={url}
              onChangeText={setUrl}
              onSubmitEditing={handleGo}
              placeholder="Enter URL"
              placeholderTextColor="#888"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="go"
            />
          </View>
        </View>

        {/* Navigation Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            onPress={handleBack}
            disabled={!canGoBack}
            style={styles.button}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={canGoBack ? '#fff' : '#555'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleForward}
            disabled={!canGoForward}
            style={styles.button}
          >
            <Ionicons
              name="arrow-forward"
              size={24}
              color={canGoForward ? '#fff' : '#555'}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleRefresh} style={styles.button}>
            <Ionicons name="refresh" size={24} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleGo} style={styles.button}>
            <Ionicons name="globe" size={24} color="#fff" />
          </TouchableOpacity>

          {/* Debug button (toggle) */}
          <TouchableOpacity
            onPress={handleDebug}
            onLongPress={() => setDebugMode(!debugMode)}
            style={[styles.button, debugMode && styles.debugActive]}
          >
            <Ionicons name="bug" size={24} color={debugMode ? '#4ade80' : '#fff'} />
          </TouchableOpacity>
        </View>

        {/* Loading Indicator */}
        {loading && (
          <View style={styles.loadingBar}>
            <ActivityIndicator size="small" color="#4ade80" />
          </View>
        )}

        {/* WebView */}
        <WebView
          ref={webViewRef}
          source={{
            uri: currentUrl,
            headers: {
              'User-Agent': DESKTOP_UA,
              'sec-ch-ua': '"Google Chrome";v="120", "Chromium";v="120", "Not-A.Brand";v="99"',
              'sec-ch-ua-mobile': '?0',
              'sec-ch-ua-platform': '"Windows"',
            },
          }}
          userAgent={DESKTOP_UA}
          injectedJavaScriptBeforeContentLoaded={getSpoofScript()}
          injectedJavaScriptBeforeContentLoadedForMainFrameOnly={false}
          onNavigationStateChange={handleNavigationStateChange}
          onLoadStart={handleLoadStart}
          onLoadEnd={handleLoadEnd}
          onMessage={handleMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          geolocationEnabled={true}
          onPermissionRequest={(req) => {
            if (req.resources.includes('geolocation')) {
              req.grant(req.resources);
            }
          }}
          scalesPageToFit={false}
          textZoom={100}
          style={styles.webview}
          allowsBackForwardNavigationGestures={true}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addressBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#2a2a2a',
    color: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    fontSize: 14,
  },
  controls: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  button: {
    padding: 8,
  },
  debugActive: {
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
  },
  loadingBar: {
    height: 3,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  webview: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
