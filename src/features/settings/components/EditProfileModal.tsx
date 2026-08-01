import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { Typography } from "../../../components/Typography";
import { BorderRadius, Colors, Spacing } from "../../../core/theme";

interface EditProfileModalProps {
  visible: boolean;
  initialName: string;
  initialEmail: string;
  onClose: () => void;
  onSave: (name: string, email: string) => void;
}

export default function EditProfileModal({
  visible,
  initialName,
  initialEmail,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);

  useEffect(() => {
    if (visible) {
      setName(initialName);
      setEmail(initialEmail);
    }
  }, [visible, initialName, initialEmail]);

  const handleSave = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSave(name.trim(), email.trim());
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              style={styles.sheet}
            >
              <View style={styles.handleContainer}>
                <View style={styles.handle} />
              </View>

              <View style={styles.header}>
                <Typography size="lg" weight="bold">
                  Edit Profile
                </Typography>
                <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                  <MaterialIcons name="close" size={20} color={Colors.slate[500]} />
                </TouchableOpacity>
              </View>

              <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                  <Typography size="2xl" weight="bold" color={Colors.primary}>
                    {name
                      ? name.trim().split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
                      : "✨"}
                  </Typography>
                </View>
              </View>

              <View style={styles.field}>
                <Typography size="sm" weight="bold" color={Colors.slate[500]}>
                  NAME
                </Typography>
                <View style={styles.inputContainer}>
                  <MaterialIcons name="person-outline" size={20} color={Colors.slate[400]} />
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Your name"
                    placeholderTextColor={Colors.slate[300]}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Typography size="sm" weight="bold" color={Colors.slate[500]}>
                  EMAIL
                </Typography>
                <View style={styles.inputContainer}>
                  <MaterialIcons name="mail-outline" size={20} color={Colors.slate[400]} />
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="your@email.com"
                    placeholderTextColor={Colors.slate[300]}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.8}>
                <Typography size="base" weight="bold" color="#fff">
                  Save Changes
                </Typography>
              </TouchableOpacity>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.background.light,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
    paddingBottom: Spacing.xl,
  },
  handleContainer: {
    alignItems: "center",
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.slate[300],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.slate[100],
    justifyContent: "center",
    alignItems: "center",
  },
  avatarContainer: {
    alignItems: "center",
    paddingVertical: Spacing.lg,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(238, 95, 43, 0.12)",
    borderWidth: 1.5,
    borderColor: "rgba(238, 95, 43, 0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  field: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: "#fff",
    borderRadius: BorderRadius.default,
    borderWidth: 1,
    borderColor: Colors.slate[200],
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: Colors.slate[800],
    paddingVertical: Spacing.xs,
  },
  saveButton: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    height: 52,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
});
