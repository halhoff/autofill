import $ from "jquery";


$(async function () {
  let userInfo = await browser.storage.local.get();

  if (!userInfo) {
    console.error("Failed to load user info.");
    return;
  }

  // console.log("Loaded user info:", userInfo);

  browser.runtime.onMessage.addListener(function (message) {
    if (message.command === "RUN_AUTOFILL") {
      runAutofill(Object.entries(userInfo));
    }
  });
});


function isInputRequired(input: HTMLInputElement) {
  if (input.required || input.getAttribute('aria-required') === 'true')
      return true;

  if (input.labels && input.labels.length > 0) {
    if (input.labels[0].textContent.includes('*')) {
      return true;
    }
  }

  return false;
}


function populateInputField(input: HTMLInputElement, text: string) {
  const targetWindow = (window as any).wrappedJSObject || window;
  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    targetWindow.HTMLInputElement.prototype,
    "value"
  )!.set;

  input.focus(); 
  nativeInputValueSetter!.call(input, text);
  input.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true }));
  input.dispatchEvent(new KeyboardEvent('keypress', { bubbles: true }));
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  input.blur();
}


async function runAutofill(userInfoEntries: [string, string][]) {
  console.log('Autofilling job application...');

  const userInfo = new Map<string, string>(userInfoEntries);

  // console.log(userInfo);

  const inputs = document.getElementsByTagName('input');
  
  if (inputs.length === 0) {
    console.log("No inputs found.");
    return;
  }

  for (const input of inputs) {
    let identifier = (
      (input.labels && input.labels.length > 0 ? input.labels[0].textContent : '') + " " +
      (input.name || '') + " " +
      (input.id || '') + " " +
      (input.placeholder || '') + " " +
      (input.getAttribute('aria-label') || '')
    ).toLowerCase();

    // console.log(identifier);

    const has = (word: string) => identifier.includes(word);
    const get = (key: string) => userInfo.get(key) || "";

    if (has('first') && has('name')) {
      populateInputField(input, get("firstName"));
    } else if (has('last') && has('name')) {
      populateInputField(input, get("lastName"));
    } else if (isInputRequired(input) && has('middle') && has('name')) {
      populateInputField(input, get("middleName"));
    } else if (has('name')) {
      populateInputField(input, [get("firstName"), get("lastName")].filter(Boolean).join(" "));
    } else if (has('email')) {
      populateInputField(input, get("email"));
    } else if (isInputRequired(input) && has('phone')) {
      populateInputField(input, get("phone"));
    } else if (isInputRequired(input) && has('address')) {
      populateInputField(input, get("address"));
    } else if (has('linkedin')) {
      populateInputField(input, get("linkedin"));
    } else if (has('github')) {
      populateInputField(input, get("github"));
    } else if (has('portfolio') || has('website')) {
      populateInputField(input, get("website"));
    } else if (has('school')) {
      populateInputField(input, get("school"));
      await new Promise(x => setTimeout(x, 500));
      $('[role="option"], option').each(function () {
        if ($(this).text().includes(get("school"))) {
          $(this).trigger('click');
          return false; // break
        }
      });
    } else if (has('major')) {
      populateInputField(input, get("major"));
    } else if (has('authorized')) {
      populateInputField(input, 'Yes');
    } else if (has('immigration')) {
      populateInputField(input, 'No');
    } else if (identifier.includes('resume') && input.type === 'file') {
      const blob = base64ToBlob(get("resumePdf"));

      const rebuiltFile = new File([blob], get("resumeName") || "resume.pdf", { type: "application/pdf" });

      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(rebuiltFile);

      input.files = dataTransfer.files;

      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      console.log("Added resume with size:", rebuiltFile.size);
    }
  }
}


function base64ToBlob(data: string) {
  const splitData = data.split(',');
  const byteString = atob(splitData[1]);
  const type = splitData[0].split(':')[1].split(';')[0];

  const buffer = new ArrayBuffer(byteString.length);
  const array = new Uint8Array(buffer);
  for (let i = 0; i < byteString.length; ++i) {
    array[i] = byteString.charCodeAt(i);
  }

  return new Blob([buffer], { type });
}