# On Android, typing two r's into a text field that isn't an `EditText`, or that is in a `Modal`, reloads a debug build

React Native 0.88.1 (New Architecture), the newest, and `main` reads the same; Expo SDK 58 (`expo` 58.1.1, `@expo/ui` 58.1.0); Android 17 emulator (x86_64), debug build.

A debug build reloads its JavaScript when R is pressed twice within 200 ms, unless the focused view is an `EditText`.
A text field that isn't one gets no such exemption, so typing a word with two r's close together into it, such as "error", reloads the app and loses what was typed.
This app shows it with the Jetpack Compose `BasicTextField` that `@expo/ui`'s `TextInput` renders on Android.
A text field in a `Modal` gets no exemption either, `EditText` or not.
Only key events reach the check, as a hardware keyboard sends them, such as the computer's keyboard typing into an emulator, or `adb shell input text`.

## Steps

1. `npm install`, then `npx expo run:android`. Android 17 asks whether the app may find nearby devices, which the debug build needs to load from Metro: allow it.
2. Tap the *Compose field*, then type `rr` on the computer's keyboard, or run `adb shell input text rr`.
3. Tap the *EditText field* and type `rr` the same way.
4. Tap *Open a Modal*, then the *Compose field in the Modal*, and type `rr` the same way.
5. Do step 4 again with the *EditText field in the Modal*.

## Expected

Every field shows `rr`, and the *JavaScript loaded at* time stays the same.

## Actual

The *EditText field* shows `rr`.
In the *Compose field*, the app reloads: the time changes, and the field is empty again.
In both fields in the Modal, the app reloads the same way, and the Modal closes.

With no text field focused, R twice reloads, as the shortcut should.
After a fresh launch, the first key moves the focus to *A focusable view that isn't a text field*, ahead of the fields, so `adb shell input keyevent KEYCODE_R KEYCODE_R` reloads.
In the Modal, the first key moves the focus to its own focusable view the same way, and R twice reloads there too.

## Cause

`DoubleTapReloadRecognizer.didDoubleTapR`, in `ReactAndroid/src/main/java/com/facebook/react/devsupport/DoubleTapReloadRecognizer.kt`, counts an R unless the view it is given `is EditText`, and `ReactDelegate.shouldShowDevMenuOrReload` gives it `activity.currentFocus` from the activity's `onKeyUp`.
A Compose text field lets the key-up of a typed letter reach the activity, and the focused view is then Compose's `AndroidComposeView`, which isn't an `EditText`.
A `Modal`'s dialog hands every key-up but Back and Escape on to the activity's `onKeyUp` from its `OnKeyListener`, in `ReactModalHostView.kt`, before its own views see it, and the activity's `currentFocus` is a view of the activity's window, never the text field in the dialog.

Exempting, as well, a focused view whose `onCheckIsTextEditor()` is true covers it: Android documents that method as how a view says it is a text editor, and `AndroidComposeView` answers true while a text field in it has focus.
For a text field in another window, such as a Modal's, `ReactDelegate.shouldShowDevMenuOrReload` can skip the check while `InputMethodManager.isAcceptingText()` is true, as it is while a text field takes input.
`installed-package.patch` makes both changes to `node_modules/react-native`.
With the patched classes compiled into 0.88.1's `react-android`, `rr` types `rr` without reloading in every field, and R twice still reloads with a focusable view that isn't a text field focused, on the screen and in the Modal.
