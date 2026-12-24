/* ==========================================================================
   ENGLISH 8 MASTER - PWA Installation & Service Worker Manager
   - Lắng nghe beforeinstallprompt thực tế (không giả lập thành công)
   - Phát hiện chế độ standalone và ẩn nút cài đặt khi đã mở như ứng dụng
   - Đăng ký Service Worker tương thích thư mục con GitHub Pages
   ========================================================================== */

(function (global) {
  'use strict';

  let deferredPrompt = null;
  let swRegistration = null;
  let offlineReady = false; // true khi đã lưu xong toàn bộ tệp để học không cần mạng
  let onStateChangeCallback = null;

  function isStandaloneMode() {
    const mediaMatch = global.matchMedia && global.matchMedia('(display-mode: standalone)').matches;
    const iosStandalone = global.navigator && global.navigator.standalone === true;
    const androidRef = document.referrer && document.referrer.startsWith('android-app://');
    return Boolean(mediaMatch || iosStandalone || androidRef);
  }

  function notifyChange() {
    if (typeof onStateChangeCallback === 'function') {
      onStateChangeCallback(getInstallState());
    }
  }

  function getInstallState() {
    return {
      isStandalone: isStandaloneMode(),
      canNativeInstall: Boolean(deferredPrompt) && !isStandaloneMode(),
      isOnline: navigator.onLine,
      swReady: offlineReady
    };
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) {
      return;
    }
    // Bản mới vừa nhận quyền: tự tải lại nếu không đang làm bài, dữ liệu học giữ nguyên
    let hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && typeof global.ENG8_CAN_RELOAD === 'function' && global.ENG8_CAN_RELOAD()) {
        global.location.reload();
      }
      hadController = true;
    });
    global.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./service-worker.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          swRegistration = reg;
          navigator.serviceWorker.ready.then(() => {
            offlineReady = true;
            notifyChange();
          });

          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                const autoReload = typeof global.ENG8_CAN_RELOAD === 'function' && global.ENG8_CAN_RELOAD();
                if (!autoReload && typeof global.ENG8_TOAST === 'function') {
                  global.ENG8_TOAST('Đã có phiên bản mới. Tải lại trang để cập nhật (dữ liệu học tập được giữ nguyên).');
                }
              }
            });
          });
        })
        .catch(() => {
          // Không làm gián đoạn ứng dụng nếu mở qua file://
        });
    });
  }

  async function triggerInstall() {
    if (isStandaloneMode()) {
      return { outcome: 'already-standalone' };
    }
    if (!deferredPrompt) {
      return { outcome: 'manual-required' };
    }
    try {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      deferredPrompt = null;
      notifyChange();
      return { outcome: choiceResult && choiceResult.outcome ? choiceResult.outcome : 'dismissed' };
    } catch (err) {
      return { outcome: 'manual-required' };
    }
  }

  // Kiểm tra bản mới: 'updated' | 'latest' | 'offline' | 'unsupported'
  async function checkForUpdate() {
    if (!swRegistration) return 'unsupported';
    if (!navigator.onLine) return 'offline';
    try {
      await swRegistration.update();
      return swRegistration.installing || swRegistration.waiting ? 'updated' : 'latest';
    } catch (err) {
      return 'offline';
    }
  }

  function init(callback) {
    onStateChangeCallback = callback;

    global.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      notifyChange();
    });

    global.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      notifyChange();
      if (typeof global.ENG8_TOAST === 'function') {
        global.ENG8_TOAST('Đã cài đặt ENGLISH 8 MASTER lên màn hình chính!');
      }
    });

    global.addEventListener('online', notifyChange);
    global.addEventListener('offline', notifyChange);

    if (global.matchMedia) {
      const mql = global.matchMedia('(display-mode: standalone)');
      if (mql.addEventListener) {
        mql.addEventListener('change', notifyChange);
      }
    }

    registerServiceWorker();
    notifyChange();
  }

  global.ENG8_INSTALL = {
    init,
    isStandaloneMode,
    getInstallState,
    triggerInstall,
    checkForUpdate
  };
})(window);
