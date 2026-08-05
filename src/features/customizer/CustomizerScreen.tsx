import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import * as MediaLibrary from "expo-media-library";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import { BlobGradient } from "../../components/BlobGradient";
import { GradientBackground } from "../../components/GradientBackground";
import { GrainLevel } from "../../components/GrainOverlay";
import { PremiumButton } from "../../components/PremiumButton";
import { Typography } from "../../components/Typography";
import { QuoteStyle } from "../../core/database/types";
import { Storage } from "../../core/storage/storage";
import { BlobGradients, BorderRadius, Colors, PremiumGradients, Spacing } from "../../core/theme";
import { GRAIN_OPTIONS, TEXT_COLOR_OPTIONS } from "../../core/theme/quoteStyleTokens";
import { QUOTE_TEXT_SIZES, QuoteTextSizeKey } from "../../core/theme/quoteTextSizes";

const FONT_OPTIONS = [
  { id: "poppins", name: "Poppins", variant: "poppins" as const, weight: "bold" as const },
  { id: "poppinsBold", name: "Poppins Black", variant: "poppins" as const, weight: "extrabold" as const },
  { id: "jakarta", name: "Jakarta Sans", variant: "display" as const, weight: "bold" as const },
  { id: "dmSerif", name: "DM Serif", variant: "dmSerif" as const, weight: "regular" as const },
  { id: "serif", name: "Modern Serif", variant: "serif" as const, weight: "regular" as const },
  { id: "playfair", name: "Playfair", variant: "playfair" as const, weight: "bold" as const },
  { id: "cormorant", name: "Cormorant", variant: "cormorant" as const, weight: "bold" as const },
  { id: "lora", name: "Lora", variant: "lora" as const, weight: "semiBold" as const },
  { id: "nunito", name: "Nunito", variant: "nunito" as const, weight: "bold" as const },
  { id: "mono", name: "Mono", variant: "mono" as const, weight: "regular" as const },
];

const ALIGN_OPTIONS = [
  { id: "left" as const, icon: "format-align-left" as const },
  { id: "center" as const, icon: "format-align-center" as const },
  { id: "right" as const, icon: "format-align-right" as const },
];

const AUTHOR_STYLES = [
  { id: "dash", format: (a: string) => `— ${a}` },
  { id: "by", format: (a: string) => `— by ${a}` },
  { id: "name", format: (a: string) => a },
  { id: "quoted", format: (a: string) => `"${a}"` },
];

const TEXT_SIZES = [
  { id: "xs", label: "XS", size: QUOTE_TEXT_SIZES.xs.typographySize },
  { id: "sm", label: "SM", size: QUOTE_TEXT_SIZES.sm.typographySize },
  { id: "md", label: "MD", size: QUOTE_TEXT_SIZES.md.typographySize },
  { id: "lg", label: "LG", size: QUOTE_TEXT_SIZES.lg.typographySize },
  { id: "xl", label: "XL", size: QUOTE_TEXT_SIZES.xl.typographySize },
];

export default function CustomizerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const previewRef = useRef<View>(null);

  const phraseStyle = useMemo(() => {
    try {
      const raw = Array.isArray(params.style) ? params.style[0] : params.style;
      return raw ? (JSON.parse(raw) as QuoteStyle) : null;
    } catch {
      return null;
    }
  }, [params.style]);

  const initialFont = useMemo(() => {
    if (!phraseStyle) return FONT_OPTIONS[0];
    return FONT_OPTIONS.find((f) => f.id === phraseStyle.fontFamily) || FONT_OPTIONS[0];
  }, [phraseStyle]);

  const initialTextColor = useMemo(() => {
    if (!phraseStyle) return TEXT_COLOR_OPTIONS[0];
    return TEXT_COLOR_OPTIONS.find((tc) => tc.id === phraseStyle.textColor) || TEXT_COLOR_OPTIONS[0];
  }, [phraseStyle]);

  const initialTextSize = useMemo(() => {
    if (!phraseStyle) return TEXT_SIZES[1];
    return TEXT_SIZES.find((ts) => ts.id === phraseStyle.fontSize) || TEXT_SIZES[1];
  }, [phraseStyle]);

  const initialBackground = useMemo(() => {
    if (!phraseStyle) return { blob: BlobGradients[0], bg: PremiumGradients[0], useBlob: true };
    const blobMatch = BlobGradients.find((b) => b.id === phraseStyle.backgroundId);
    if (blobMatch) return { blob: blobMatch, bg: PremiumGradients[0], useBlob: true };
    const premiumMatch = PremiumGradients.find((p) => p.id === phraseStyle.backgroundId);
    return { blob: BlobGradients[0], bg: premiumMatch || PremiumGradients[0], useBlob: false };
  }, [phraseStyle]);

  const [userName, setUserName] = useState("");
  const [selectedBg, setSelectedBg] = useState(initialBackground.bg);
  const [selectedBlob, setSelectedBlob] = useState(initialBackground.blob);
  const [useBlob, setUseBlob] = useState(initialBackground.useBlob);
  const [selectedFont, setSelectedFont] = useState(initialFont);
  const [selectedTextColor, setSelectedTextColor] = useState(initialTextColor);
  const [textAlign, setTextAlign] = useState<"left" | "center" | "right">(phraseStyle?.textAlign || "center");
  const [selectedAuthorStyle, setSelectedAuthorStyle] = useState(AUTHOR_STYLES[0]);
  const [selectedTextSize, setSelectedTextSize] = useState(initialTextSize);
  const [showLogo, setShowLogo] = useState(phraseStyle?.showLogo ?? true);
  const [showQuoteMark, setShowQuoteMark] = useState(phraseStyle?.showQuotes ?? true);
  const [showSignature, setShowSignature] = useState(true);
  const [showGrain, setShowGrain] = useState(phraseStyle?.showGrain ?? true);
  const [grainLevel, setGrainLevel] = useState<GrainLevel>(phraseStyle?.grainLevel || "medium");
  const [isSaving, setIsSaving] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    Storage.getOnboardingSettings().then((settings) => {
      if (settings?.userName) {
        setUserName(settings.userName);
      }
    });
  }, []);

  const captureImage = async () => {
    try {
      const uri = await captureRef(previewRef, {
        format: "png",
        quality: 1,
      });
      return uri;
    } catch (e) {
      console.error("Capture failed:", e);
      Alert.alert("Error", "No se pudo capturar la imagen");
      return null;
    }
  };

  const handleShare = async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      const uri = await captureImage();
      if (!uri) return;

      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: "Compartir_quote_de_Shine_On",
      });

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      console.error("Share failed:", e);
      Alert.alert("Error", "No se pudo compartir la imagen");
    } finally {
      setIsSharing(false);
    }
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const uri = await captureImage();
      if (!uri) return;

      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso denegado", "Necesitamos permiso para guardar la imagen en tu galería");
        return;
      }

      const asset = await MediaLibrary.createAssetAsync(uri);
      const album = await MediaLibrary.getAlbumAsync("Shine On");
      if (album) {
        await MediaLibrary.addAssetsToAlbumAsync([asset], album);
      } else {
        await MediaLibrary.createAlbumAsync("Shine On", asset);
      }

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Listo", "Imagen guardada en tu galería");
    } catch (e) {
      console.error("Save failed:", e);
      Alert.alert("Error", "No se pudo guardar la imagen");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (value: boolean) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    return !value;
  };

  const isProcessing = isSaving || isSharing;
  const authorText = (Array.isArray(params.author) ? params.author[0] : params.author) || "Peter Drucker";
  const isDarkBg = useBlob
    ? selectedBlob.layers[0].colors[0] === "#0a001a" ||
      selectedBlob.layers[0].colors[0] === "#1a0a00" ||
      selectedBlob.layers[0].colors[0] === "#1a0020" ||
      selectedBlob.layers[0].colors[0] === "#001122" ||
      selectedBlob.layers[0].colors[0] === "#0d1b2a" ||
      selectedBlob.layers[0].colors[0] === "#0a0015" ||
      selectedBlob.layers[0].colors[0] === "#001220" ||
      selectedBlob.layers[0].colors[0] === "#0a1a0a" ||
      selectedBlob.layers[0].colors[0] === "#1a0a12" ||
      selectedBlob.layers[0].colors[0] === "#1a0800" ||
      selectedBlob.layers[0].colors[0] === "#1a0a0a"
    : selectedBg.colors[0] === "#000011" ||
      selectedBg.colors[0] === "#0c0c1d" ||
      selectedBg.colors[0] === "#0a0015" ||
      selectedBg.colors[0] === "#0d0008" ||
      selectedBg.colors[0] === "#1a0a00" ||
      selectedBg.colors[0] === "#1a1000" ||
      selectedBg.colors[0] === "#1a0f05" ||
      selectedBg.colors[0] === "#0a1a0a" ||
      selectedBg.colors[0] === "#001220" ||
      selectedBg.colors[0] === "#1a0a12" ||
      selectedBg.colors[0] === "#1a0800" ||
      selectedBg.colors[0] === "#1a0a0a" ||
      selectedBg.colors[0] === "#0a0015" ||
      selectedBg.colors[0] === "#1e293b" ||
      selectedBg.colors[0] === "#001122" ||
      selectedBg.colors[0] === "#0d0008";

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={() => router.back()} disabled={isProcessing}>
            <MaterialIcons name="arrow-back-ios-new" size={24} color={Colors.primary} />
          </TouchableOpacity>
          <Typography size="lg" weight="bold">
            Make it Yours
          </Typography>
          <View style={styles.headerButton} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.previewSection}>
            <View style={styles.previewWrapper}>
              <View ref={previewRef} collapsable={false} style={styles.preview}>
                {useBlob ? (
                  <BlobGradient
                    layers={selectedBlob.layers}
                    grain={showGrain}
                    grainLevel={grainLevel}
                    style={styles.previewGradient}
                  >
                    {showLogo && (
                      <LinearGradient
                        colors={["rgba(255,255,255,0.45)", "rgba(255,255,255,0.25)"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.previewTop}
                      >
                        <MaterialIcons name="auto-awesome" size={16} color={Colors.primary} />
                        <Typography
                          size="xs"
                          weight="bold"
                          color={Colors.slate[600]}
                          style={styles.previewLogoText}
                        >
                          SHINE ON
                        </Typography>
                      </LinearGradient>
                    )}

                    <View
                      style={[
                        styles.previewContent,
                        {
                          alignItems:
                            textAlign === "left"
                              ? "flex-start"
                              : textAlign === "right"
                                ? "flex-end"
                                : "center",
                        },
                      ]}
                    >
                      {showQuoteMark && (
                        <MaterialIcons
                          name="format-quote"
                          size={40}
                          color="rgba(255,255,255,0.5)"
                          style={[
                            styles.quoteIcon,
                            textAlign === "left" && styles.quoteIconLeft,
                            textAlign === "right" && styles.quoteIconRight,
                          ]}
                        />
                      )}
                      <Typography
                        variant={selectedFont.variant}
                        size={selectedTextSize.size}
                        weight={selectedFont.weight}
                        italic={selectedFont.variant === "serif" || selectedFont.variant === "playfair"}
                        color={selectedTextColor.color}
                        style={[
                          styles.previewText,
                          {
                            textAlign: textAlign as any,
                            lineHeight: QUOTE_TEXT_SIZES[selectedTextSize.id as QuoteTextSizeKey]?.lineHeight,
                          },
                        ]}
                      >
                        {params.text || "The best way to predict the future is to create it."}
                      </Typography>
                      <View
                        style={[
                          styles.previewDivider,
                          textAlign === "left" && styles.previewDividerLeft,
                          textAlign === "right" && styles.previewDividerRight,
                        ]}
                      />
                      <Typography
                        size="lg"
                        weight="medium"
                        color="rgba(255,255,255,0.8)"
                        style={{ textAlign: textAlign as any }}
                      >
                        {selectedAuthorStyle.format(authorText)}
                      </Typography>
                    </View>

                    {showSignature && (
                      <View style={styles.previewBottom}>
                        <Typography size="xs" weight="medium" color="rgba(255,255,255,0.5)">
                          shared by{" "}
                          <Typography size="xs" weight="medium" color="#ffffff">
                            {userName}
                          </Typography>
                        </Typography>
                      </View>
                    )}
                  </BlobGradient>
                ) : (
                  <GradientBackground
                    colors={selectedBg.colors}
                    start={selectedBg.start}
                    end={selectedBg.end}
                    grain={showGrain}
                    grainLevel={grainLevel}
                    style={styles.previewGradient}
                  >
                    {showLogo && (
                      <LinearGradient
                        colors={["rgba(255,255,255,0.45)", "rgba(255,255,255,0.25)"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.previewTop}
                      >
                        <MaterialIcons name="wb-sunny" size={16} color={Colors.primary} />
                        <Typography
                          size="xs"
                          weight="bold"
                          color={isDarkBg ? "rgba(255,255,255,0.6)" : Colors.slate[600]}
                          style={styles.previewLogoText}
                        >
                          SHINE ON
                        </Typography>
                      </LinearGradient>
                    )}

                    <View
                      style={[
                        styles.previewContent,
                        {
                          alignItems:
                            textAlign === "left"
                              ? "flex-start"
                              : textAlign === "right"
                                ? "flex-end"
                                : "center",
                        },
                      ]}
                    >
                      {showQuoteMark && (
                        <MaterialIcons
                          name="format-quote"
                          size={40}
                          color={Colors.primary}
                          style={[
                            styles.quoteIcon,
                            textAlign === "left" && styles.quoteIconLeft,
                            textAlign === "right" && styles.quoteIconRight,
                          ]}
                        />
                      )}
                      <Typography
                        variant={selectedFont.variant}
                        size={selectedTextSize.size}
                        weight={selectedFont.weight}
                        italic={selectedFont.variant === "serif" || selectedFont.variant === "playfair"}
                        color={selectedTextColor.color}
                        style={[
                          styles.previewText,
                          {
                            textAlign: textAlign as any,
                            lineHeight: QUOTE_TEXT_SIZES[selectedTextSize.id as QuoteTextSizeKey]?.lineHeight,
                          },
                        ]}
                      >
                        {params.text || "The best way to predict the future is to create it."}
                      </Typography>
                      <View
                        style={[
                          styles.previewDivider,
                          textAlign === "left" && styles.previewDividerLeft,
                          textAlign === "right" && styles.previewDividerRight,
                        ]}
                      />
                      <Typography
                        size="lg"
                        weight="medium"
                        color={isDarkBg ? "#ffffff" : Colors.primary}
                        style={{ textAlign: textAlign as any }}
                      >
                        {selectedAuthorStyle.format(authorText)}
                      </Typography>
                    </View>

                    {showSignature && (
                      <View style={styles.previewBottom}>
                        <Typography
                          size="xs"
                          weight="medium"
                          color={isDarkBg ? "rgba(255,255,255,0.5)" : Colors.slate[500]}
                        >
                          shared by{" "}
                          <Typography size="xs" weight="medium" color={isDarkBg ? "#ffffff" : Colors.primary}>
                            {userName}
                          </Typography>
                        </Typography>
                      </View>
                    )}
                  </GradientBackground>
                )}
              </View>
            </View>
            <Typography size="sm" weight="medium" color={Colors.slate[500]} style={styles.previewLabel}>
              9:16 Preview for Stories
            </Typography>
          </View>

          <View style={styles.controls}>
            {/* Text Alignment */}
            <View style={styles.controlSection}>
              <Typography size="base" weight="bold" style={styles.sectionLabel}>
                Text Alignment
              </Typography>
              <View style={styles.alignRow}>
                {ALIGN_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.id}
                    style={[styles.alignButton, textAlign === opt.id && styles.alignButtonActive]}
                    onPress={() => {
                      setTextAlign(opt.id);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    disabled={isProcessing}
                  >
                    <MaterialIcons
                      name={opt.icon}
                      size={22}
                      color={textAlign === opt.id ? "#fff" : Colors.slate[600]}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Text Color */}
            <View style={styles.controlSection}>
              <Typography size="base" weight="bold" style={styles.sectionLabel}>
                Text Color
              </Typography>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.optionsRow}
              >
                {TEXT_COLOR_OPTIONS.map((tc) => (
                  <TouchableOpacity
                    key={tc.id}
                    style={styles.optionItem}
                    onPress={() => {
                      setSelectedTextColor(tc);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    disabled={isProcessing}
                  >
                    <View
                      style={[
                        styles.colorCircle,
                        { backgroundColor: tc.color },
                        selectedTextColor.id === tc.id && styles.colorCircleActive,
                        tc.id === "white" && styles.colorCircleWhite,
                      ]}
                    />
                    <Typography
                      size="xs"
                      weight={selectedTextColor.id === tc.id ? "bold" : "medium"}
                      color={selectedTextColor.id === tc.id ? Colors.slate[900] : Colors.slate[500]}
                    >
                      {tc.label}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Text Size */}
            <View style={styles.controlSection}>
              <Typography size="base" weight="bold" style={styles.sectionLabel}>
                Text Size
              </Typography>
              <View style={styles.alignRow}>
                {TEXT_SIZES.map((ts) => (
                  <TouchableOpacity
                    key={ts.id}
                    style={[styles.alignButton, selectedTextSize.id === ts.id && styles.alignButtonActive]}
                    onPress={() => {
                      setSelectedTextSize(ts);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    disabled={isProcessing}
                  >
                    <Typography
                      size="xs"
                      weight="bold"
                      color={selectedTextSize.id === ts.id ? "#fff" : Colors.slate[600]}
                    >
                      {ts.label}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Author Style */}
            <View style={styles.controlSection}>
              <Typography size="base" weight="bold" style={styles.sectionLabel}>
                Author Style
              </Typography>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.optionsRow}
              >
                {AUTHOR_STYLES.map((as) => (
                  <TouchableOpacity
                    key={as.id}
                    style={[styles.fontButton, selectedAuthorStyle.id === as.id && styles.fontButtonActive]}
                    onPress={() => {
                      setSelectedAuthorStyle(as);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    disabled={isProcessing}
                  >
                    <Typography
                      size="sm"
                      weight={selectedAuthorStyle.id === as.id ? "bold" : "medium"}
                      color={selectedAuthorStyle.id === as.id ? "#fff" : Colors.slate[900]}
                    >
                      {as.format("Author")}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Backgrounds */}
            <View style={styles.controlSection}>
              <Typography size="base" weight="bold" style={styles.sectionLabel}>
                Backgrounds
              </Typography>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.optionsRow}
              >
                {BlobGradients.map((blob) => (
                  <TouchableOpacity
                    key={`blob-${blob.id}`}
                    style={styles.optionItem}
                    onPress={() => {
                      setSelectedBlob(blob);
                      setUseBlob(true);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    disabled={isProcessing}
                  >
                    <BlobGradient
                      layers={blob.layers}
                      style={[
                        styles.optionCircle,
                        useBlob && selectedBlob.id === blob.id && styles.optionCircleActive,
                      ]}
                    />
                    <Typography
                      size="xs"
                      weight={useBlob && selectedBlob.id === blob.id ? "bold" : "medium"}
                      color={useBlob && selectedBlob.id === blob.id ? Colors.slate[900] : Colors.slate[500]}
                    >
                      {blob.name}
                    </Typography>
                  </TouchableOpacity>
                ))}
                {PremiumGradients.map((bg) => (
                  <TouchableOpacity
                    key={`grad-${bg.id}`}
                    style={styles.optionItem}
                    onPress={() => {
                      setSelectedBg(bg);
                      setUseBlob(false);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    disabled={isProcessing}
                  >
                    <GradientBackground
                      colors={bg.colors}
                      start={bg.start}
                      end={bg.end}
                      style={[
                        styles.optionCircle,
                        !useBlob && selectedBg.id === bg.id && styles.optionCircleActive,
                      ]}
                    />
                    <Typography
                      size="xs"
                      weight={!useBlob && selectedBg.id === bg.id ? "bold" : "medium"}
                      color={!useBlob && selectedBg.id === bg.id ? Colors.slate[900] : Colors.slate[500]}
                    >
                      {bg.name}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Typography */}
            <View style={styles.controlSection}>
              <Typography size="base" weight="bold" style={styles.sectionLabel}>
                Typography
              </Typography>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.optionsRow}
              >
                {FONT_OPTIONS.map((font) => (
                  <TouchableOpacity
                    key={font.id}
                    style={[styles.fontButton, selectedFont.id === font.id && styles.fontButtonActive]}
                    onPress={() => {
                      setSelectedFont(font);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    disabled={isProcessing}
                  >
                    <Typography
                      size="sm"
                      weight={selectedFont.id === font.id ? "bold" : "medium"}
                      color={selectedFont.id === font.id ? "#fff" : Colors.slate[900]}
                    >
                      {font.name}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Element Toggles */}
            <View style={styles.controlSection}>
              <Typography size="base" weight="bold" style={styles.sectionLabel}>
                Elements
              </Typography>
              <View style={styles.toggleRow}>
                <TouchableOpacity
                  style={[styles.toggleButton, showLogo && styles.toggleButtonActive]}
                  onPress={async () => {
                    setShowLogo(await handleToggle(showLogo));
                  }}
                  disabled={isProcessing}
                >
                  <MaterialIcons
                    name="auto-awesome"
                    size={20}
                    color={showLogo ? "#fff" : Colors.slate[600]}
                  />
                  <Typography size="xs" weight="bold" color={showLogo ? "#fff" : Colors.slate[600]}>
                    Logo
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.toggleButton, showQuoteMark && styles.toggleButtonActive]}
                  onPress={async () => {
                    setShowQuoteMark(await handleToggle(showQuoteMark));
                  }}
                  disabled={isProcessing}
                >
                  <MaterialIcons
                    name="format-quote"
                    size={20}
                    color={showQuoteMark ? "#fff" : Colors.slate[600]}
                  />
                  <Typography size="xs" weight="bold" color={showQuoteMark ? "#fff" : Colors.slate[600]}>
                    Comillas
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.toggleButton, showSignature && styles.toggleButtonActive]}
                  onPress={async () => {
                    setShowSignature(await handleToggle(showSignature));
                  }}
                  disabled={isProcessing}
                >
                  <MaterialIcons name="person" size={20} color={showSignature ? "#fff" : Colors.slate[600]} />
                  <Typography size="xs" weight="bold" color={showSignature ? "#fff" : Colors.slate[600]}>
                    Firma
                  </Typography>
                </TouchableOpacity>
              </View>
              <View style={styles.toggleRow}>
                <TouchableOpacity
                  style={[styles.toggleButton, showGrain && styles.toggleButtonActive]}
                  onPress={async () => {
                    setShowGrain(await handleToggle(showGrain));
                  }}
                  disabled={isProcessing}
                >
                  <MaterialIcons name="grain" size={20} color={showGrain ? "#fff" : Colors.slate[600]} />
                  <Typography size="xs" weight="bold" color={showGrain ? "#fff" : Colors.slate[600]}>
                    Grain
                  </Typography>
                </TouchableOpacity>
              </View>
              {showGrain && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.optionsRow}
                >
                  {GRAIN_OPTIONS.map((gl) => (
                    <TouchableOpacity
                      key={gl.id}
                      style={[styles.fontButton, grainLevel === gl.id && styles.fontButtonActive]}
                      onPress={() => {
                        setGrainLevel(gl.id);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }}
                      disabled={isProcessing}
                    >
                      <Typography
                        size="sm"
                        weight={grainLevel === gl.id ? "bold" : "medium"}
                        color={grainLevel === gl.id ? "#fff" : Colors.slate[900]}
                      >
                        {gl.label}
                      </Typography>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>
          </View>
          <View style={styles.spacer} />
        </ScrollView>

        <View style={styles.bottomBar}>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.secondaryButton, isProcessing && styles.disabledButton]}
              onPress={handleSave}
              disabled={isProcessing}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : (
                <MaterialIcons name="save-alt" size={20} color={Colors.primary} />
              )}
              <Typography size="sm" weight="bold" color={Colors.primary}>
                {isSaving ? "Saving..." : "Save"}
              </Typography>
            </TouchableOpacity>
            <PremiumButton
              title={isSharing ? "Sharing..." : "Share"}
              onPress={handleShare}
              style={styles.primaryButton}
              disabled={isProcessing}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.light,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(238, 95, 43, 0.1)",
    backgroundColor: "rgba(248, 246, 246, 0.8)",
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    padding: Spacing.md,
  },
  previewSection: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  previewWrapper: {
    width: "100%",
    maxWidth: 340,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 32,
    elevation: 16,
  },
  preview: {
    aspectRatio: 9 / 16,
    borderRadius: BorderRadius.default,
    overflow: "hidden",
  },
  previewGradient: {
    flex: 1,
    padding: Spacing.lg,
    justifyContent: "space-between",
    alignItems: "center",
  },
  previewTop: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  previewLogoText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.slate[600],
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  previewContent: {
    flex: 1,
    justifyContent: "center",
    width: "100%",
  },
  quoteIcon: {
    opacity: 0.4,
    marginBottom: Spacing.md,
    alignSelf: "center",
  },
  quoteIconLeft: {
    alignSelf: "flex-start",
  },
  quoteIconRight: {
    alignSelf: "flex-end",
  },
  previewText: {},
  previewDivider: {
    width: 48,
    height: 4,
    backgroundColor: Colors.primary,
    borderRadius: 2,
    marginVertical: Spacing.lg,
    alignSelf: "center",
  },
  previewDividerLeft: {
    alignSelf: "flex-start",
  },
  previewDividerRight: {
    alignSelf: "flex-end",
  },
  previewBottom: {},
  previewLabel: {
    marginTop: Spacing.md,
  },
  controls: {
    gap: Spacing.xl,
  },
  controlSection: {
    gap: Spacing.md,
  },
  sectionLabel: {
    paddingHorizontal: Spacing.xs,
  },
  inputWrapper: {
    position: "relative",
  },
  inputIcon: {
    position: "absolute",
    left: Spacing.md,
    top: 18,
    zIndex: 1,
    opacity: 0.6,
  },
  input: {
    width: "100%",
    height: 56,
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "rgba(238, 95, 43, 0.1)",
    borderRadius: BorderRadius.default,
    paddingLeft: 56,
    paddingRight: Spacing.md,
    fontSize: 16,
    color: Colors.slate[900],
  },
  optionsRow: {
    gap: Spacing.md,
    paddingHorizontal: Spacing.xs,
  },
  optionItem: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  optionCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: "transparent",
  },
  optionCircleActive: {
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fontButton: {
    paddingHorizontal: Spacing.lg,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(238, 95, 43, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(238, 95, 43, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  fontButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.background.light,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
  },
  buttonRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  secondaryButton: {
    flexDirection: "row",
    gap: Spacing.xs,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(238, 95, 43, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(238, 95, 43, 0.2)",
  },
  primaryButton: {
    flex: 1,
  },
  disabledButton: {
    opacity: 0.5,
  },
  spacer: {
    height: 120,
  },
  alignRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  alignButton: {
    width: 45,
    height: 45,
    borderRadius: BorderRadius.default,
    backgroundColor: "rgba(238, 95, 43, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(238, 95, 43, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  alignButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  colorCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "transparent",
  },
  colorCircleActive: {
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  colorCircleWhite: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  toggleRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  toggleButton: {
    flex: 1,
    flexDirection: "row",
    gap: Spacing.xs,
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    borderRadius: BorderRadius.default,
    backgroundColor: "rgba(238, 95, 43, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(238, 95, 43, 0.2)",
  },
  toggleButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
});
