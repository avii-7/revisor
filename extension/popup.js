import { getLeetCodeProblem } from "./leetcode.js";
import { checkSession, createProblem, libraryUrl, signInUrl, SignInRequiredError, RevisorUnavailableError } from "./revisor-service.js";

const problemLabel = document.querySelector("#problem");
const status = document.querySelector("#status");
const saveButton = document.querySelector("#save");
const link = document.querySelector("#link");

function showLink(url, label) {
  link.href = url;
  link.textContent = label;
  link.hidden = false;
}

function showSignIn() {
  status.textContent = "Sign in to Revisor, then reopen this popup to add the problem.";
  saveButton.hidden = true;
  showLink(signInUrl, "Sign in to Revisor");
}

async function saveProblem(problem) {
  if (saveButton.disabled) return;

  saveButton.disabled = true;
  status.textContent = "Saving problem…";

  try {
    const problemUrl = await createProblem(problem);
    saveButton.hidden = true;
    status.textContent = "Problem added.";
    if (problemUrl) {
      showLink(problemUrl, "Open in Revisor");
    } else {
      showLink(libraryUrl, "Open problem library");
    }
    link.focus();
  } catch (error) {
    if (error instanceof SignInRequiredError) {
      showSignIn();
      link.focus();
      return;
    }

    status.textContent = "Couldn’t confirm the save. Check your Revisor library before trying again.";
    saveButton.hidden = true;
    showLink(libraryUrl, "Open problem library");
    link.focus();
  }
}

async function initialize() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const problem = getLeetCodeProblem(tab);
  if (!problem) {
    status.textContent = "Open a LeetCode problem to add it to Revisor.";
    return;
  }

  problemLabel.textContent = problem.title;
  problemLabel.hidden = false;
  status.textContent = "Checking your Revisor session…";

  try {
    await checkSession();
    status.textContent = "";
    saveButton.hidden = false;
    saveButton.addEventListener("click", () => void saveProblem(problem));
  } catch (error) {
    if (error instanceof SignInRequiredError) {
      showSignIn();
      return;
    }

    if (error instanceof RevisorUnavailableError) {
      status.textContent = "Revisor’s API is currently unavailable. Try again when the service is back online.";
      return;
    }

    status.textContent = "Couldn’t check your Revisor session. Close this popup and try again.";
  }
}

initialize().catch(() => {
  status.textContent = "Couldn’t read the current tab. Reopen the popup from a LeetCode problem.";
});
