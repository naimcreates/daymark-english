const find = (selector) => document.querySelector(selector);
const answers = [...document.querySelectorAll("#answers button")];
const result = find("#result");
const question = result.textContent;
const writing = find("#myline");
function countWords() {
  const n = (writing.value.match(/[a-z]+(?:['’][a-z]+)*/gi) || []).length;
  find("#words").textContent = n + (n === 1 ? " word" : " words");
}
for (const button of answers)
  button.addEventListener("click", () => {
    for (const other of answers) other.setAttribute("aria-pressed", String(button === other));
    result.textContent =
      button.textContent === "meet"
        ? "সঠিক! Nice to meet you! এখানে to-এর পর meet বসে।"
        : "আরেকবার চেষ্টা করো। এখানে to-এর পর ক্রিয়ার মূল রূপ বসবে।";
  });
writing.addEventListener("input", countWords);
find("#reset").addEventListener("click", () => {
  for (const button of answers) button.removeAttribute("aria-pressed");
  result.textContent = question;
  writing.value = "";
  countWords();
  find("details").open = false;
  answers[0].focus();
});
