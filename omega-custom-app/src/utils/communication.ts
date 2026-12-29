type NativeWindow = Window & { ReactNativeWebView?: { postMessage: (message: string) => void } };

export class Communication {
  /** Every host expects a JSON string. WizOrder web cannot read an object. */
  static post_message_to_parent(type: string, payload: unknown) {
    const message = JSON.stringify({ type, payload });
    const native = (window as NativeWindow).ReactNativeWebView;
    if (native) native.postMessage(message);
    else window.parent.postMessage(message, '*');
  }
}
