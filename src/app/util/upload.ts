/**
 * Let the user pick a local file and return its text content.
 *
 * Runs entirely in the browser (File API); nothing is sent to a server.
 * Resolves to null if the user cancels the file picker.
 */
export function pickTextFile(accept: string = '.yaml,.yml'): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.style.display = 'none';

    input.addEventListener('change', () => {
      const file: File | undefined = input.files?.[0];
      input.remove();
      if (!file) {
        resolve(null);
        return;
      }
      file.text().then(resolve, reject);
    });
    input.addEventListener('cancel', () => {
      input.remove();
      resolve(null);
    });

    document.body.appendChild(input);
    input.click();
  });
}
