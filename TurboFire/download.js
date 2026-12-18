if (/Macintosh|MacIntel/.test(navigator.userAgent) && !/iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1)) {
  document.getElementById("download").href = "https://github.com/nickingravallo/TurboFire/releases/latest";
}
