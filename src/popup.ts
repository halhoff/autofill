import $ from "jquery";


$(function () {
  $('#autofill').on('click', function () {
    browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
      browser.tabs.sendMessage(tabs[0].id!, { command: "RUN_AUTOFILL" });
    });
  });

  $('#config').on('click', () => {
    browser.runtime.openOptionsPage();
  });
});