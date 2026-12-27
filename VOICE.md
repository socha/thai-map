# Voice input

`voice-input.js` progressively enhances regional search, facility search (including
route destination search), and the shared memo. It uses the browser's
`SpeechRecognition` or `webkitSpeechRecognition` API with Japanese `ja-JP`.
See [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
for browser and recognition-service availability limitations. API presence does
not guarantee that a browser/vendor service will accept a request.

No microphone starts automatically. A user presses the microphone and handles
any browser/OS permission prompt. Audio may be processed remotely by the browser's
speech service; this is explained in the input panel. The site does not record,
upload or store audio itself and requires no new account or key. Native keyboard
dictation is offered as a fallback when the browser or service is unsupported.

Interim and final results are staged in a separate preview, not committed to the
input during recognition. Users can correct the preview and explicitly apply it.
Search dictation replaces the query; facility searches still require pressing the
search button. Memo dictation appends to the current text with a newline. Existing
memo capacity checks and the explicit Save action still apply.

Only one recognition session is active at a time. Stop, Escape, dialog close,
outside interaction, page hiding, and navigation stop or abort the current session.
Late callbacks from older sessions are ignored. Listening is limited to 60 seconds,
with a four-second stop fallback. Errors preserve input and any received preview,
and give retry/permission/native-keyboard guidance.

The workspace browser tests inject a deterministic recognition implementation to
verify partial/final result handling, manual confirmation, query submission,
memo append/save/reload, capacity checks, stale callbacks, permission errors,
session shutdown, layout, and unsupported fallback. These tests do not substitute
for recognition accuracy testing with a physical microphone on the user's device.
