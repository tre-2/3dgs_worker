import { SafeAreaView, Text, View } from "react-native";

export default function App() {
  return (
    <SafeAreaView>
      <View style={{ padding: 24 }}>
        <Text style={{ fontSize: 22, fontWeight: "600" }}>3DGS-SAM-VR</Text>
        <Text>Mobile viewer shell. Load low LOD through WebView in MVP.</Text>
      </View>
    </SafeAreaView>
  );
}
