# On Android, typing two r's into a text field that isn't an `EditText` reloads a debug build

React Native 0.88.1 (New Architecture), the newest, and `main` reads the same; Expo SDK 58 (`expo` 58.1.1, `@expo/ui` 58.1.0); Android 17 emulator (x86_64), debug build.

A debug build reloads its JavaScript when R is pressed twice within 200 ms, unless the focused view is an `EditText`.
A text field that isn't one gets no such exemption, so typing a word with two r's close together into it, such as "error", reloads the app and loses what was typed.
This app shows it with the Jetpack Compose `BasicTextField` that `@expo/ui`'s `TextInput` renders on Android.
Only key events reach the check, as a hardware keyboard sends them, such as the computer's keyboard typing into an emulator, or `adb shell input text`.

## Steps

1. `npm install`, then `npx expo run:android`. Android 17 asks whether the app may find nearby devices, which the debug build needs to load from Metro: allow it.
2. Tap the *Compose field*, then type `rr` on the computer's keyboard, or run `adb shell input text rr`.
3. Tap the *EditText field* and type `rr` the same way.

## Expected

Both fields show `rr`, and the *JavaScript loaded at* time stays the same.

## Actual

The *EditText field* shows `rr`.
In the *Compose field*, the app reloads: the time changes, and the field is empty again.

With no text field focused, R twice reloads, as the shortcut should.
After a fresh launch, the first key moves the focus to *A focusable view that isn't a text field*, ahead of the fields, so `adb shell input keyevent KEYCODE_R KEYCODE_R` reloads.

## Cause

`DoubleTapReloadRecognizer.didDoubleTapR`, in `ReactAndroid/src/main/java/com/facebook/react/devsupport/DoubleTapReloadRecognizer.kt`, counts an R unless the view it is given `is EditText`, and `ReactDelegate.shouldShowDevMenuOrReload` gives it `activity.currentFocus` from the activity's `onKeyUp`.
A Compose text field lets the key-up of a typed letter reach the activity, and the focused view is then Compose's `AndroidComposeView`, which isn't an `EditText`.

Exempting, as well, a focused view whose `onCheckIsTextEditor()` is true covers it: Android documents that method as how a view says it is a text editor, and `AndroidComposeView` answers true while a text field in it has focus.
`installed-package.patch` makes that change to `node_modules/react-native`.
With the patched class compiled into 0.88.1's `react-android`, `rr` in the *Compose field* types `rr` without reloading, and R twice and the *EditText field* behave as before.
