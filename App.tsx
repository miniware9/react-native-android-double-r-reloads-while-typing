import { Host, TextInput as ComposeTextInput } from '@expo/ui';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TextInput, View } from 'react-native';

// Runs once each time the JavaScript loads, so a reload shows as a new time.
const loadedAt = new Date().toISOString().slice(11, 23);
console.log(`JavaScript loaded at ${loadedAt}`);

export default function App() {
  return (
    <View style={styles.container}>
      <Text>JavaScript loaded at {loadedAt} UTC</Text>

      {/* The first key typed while nothing has focus moves the focus here,
          ahead of the fields, so R twice tries the shortcut itself. */}
      <View focusable style={styles.field}>
        <Text>A focusable view that isn't a text field</Text>
      </View>

      <Text style={styles.label}>@expo/ui TextInput: a Jetpack Compose BasicTextField</Text>
      <Host matchContents={{ vertical: true }} style={styles.host}>
        <ComposeTextInput placeholder="Compose field" style={styles.field} />
      </Host>

      <Text style={styles.label}>React Native TextInput: an EditText</Text>
      <TextInput placeholder="EditText field" style={styles.field} />

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
    paddingTop: 96,
    gap: 12,
  },
  label: {
    marginTop: 16,
  },
  host: {
    alignSelf: 'stretch',
  },
  field: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#888',
    borderRadius: 4,
    backgroundColor: '#fff',
  },
});
