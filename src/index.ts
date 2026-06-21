import $ from "jquery";


const Fields = [
  "first-name", "last-name", "email", "phone",
  "address", "city", "state", "county", "zipcode",
  "linkedin", "github", "website", "school", "degree",
  "major", "graduation-month", "graduation-year", "resume"
];


$(async function () {
  let userInfo = await browser.storage.local.get();

  if (userInfo) {
    console.log("Loading userInfo:", userInfo);
    for (const field of Fields) {
      if (field == "resume" && userInfo.resumePdf && userInfo.resumeName) {
        const response = await fetch(userInfo.resumePdf);
        const blob = await response.blob();

        const rebuiltFile = new File([blob], userInfo.resumeName || "resume.pdf", { type: "application/pdf" });

        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(rebuiltFile);

        const input = $('#resume')[0] as HTMLInputElement;
        input.files = dataTransfer.files;

        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));

        $('#resume-size').text(`${rebuiltFile.size} bytes`);
      } else
        $(`#${field}`).val(userInfo[convertCase(field)]);
    }
  }

  $('#loading').hide();
  $('#form').show();

  $('#resume').on('change', function (e) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file)
      return;

    $('#resume-size').text(`${file.size} bytes`);

    const reader = new FileReader();

    reader.onload = async function (e) {
      const base64String = e.target?.result as string;

      await browser.storage.local.set({ 
        resumePdf: base64String,
        resumeName: file.name
      });
    }

    reader.readAsDataURL(file);
  });

  $('#save').on('click', async function () {
    await browser.storage.local.set({
      "firstName": $('#first-name').val(),
      "lastName": $('#last-name').val(),
      "email": $('#email').val(),
      "phone": $('#phone').val(),
      "address": $('#address').val(),
      "city": $('#city').val(),
      "state": $('#state').val(),
      "county": $('#county').val(),
      "zipcode": $('#zipcode').val(),
      "linkedin": $('#linkedin').val(),
      "github": $('#github').val(),
      "website": $('#website').val(),
      "school": $('#school').val(),
      "degree": $('#degree').val(),
      "major": $('#major').val(),
      "graduationMonth": $('#graduation-month').val(),
      "graduationYear": $('#graduation-year').val()
    });

    console.log("Saved user info.");

    $('#save').text('Saved!');
    setTimeout(() => $('#save').text('Save'), 2000);
  });
});


function convertCase(str: String) {
  return str.replace(/-./g, x=>x[1].toUpperCase());
}