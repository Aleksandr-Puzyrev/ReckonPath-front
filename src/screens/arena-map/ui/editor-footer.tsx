import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@shared/ui/button";

import { styles } from "./arena-map-styles";

interface IEditorFooter {
  isValid: boolean;
  isOnline: boolean;
  canSave: boolean;
  isChecking: boolean;
  isSaving: boolean;
  onCheck: () => void;
  onSave: () => void;
}

const EditorFooter = ({
  isValid,
  isOnline,
  canSave,
  isChecking,
  isSaving,
  onCheck,
  onSave,
}: IEditorFooter) => {
  const { t } = useTranslation();

  return (
    <View style={styles.footer}>
      <View style={styles.footerAction}>
        <Button
          testID="editor-check-button"
          label={t("map.check")}
          variant="secondary"
          isDisabled={!isValid}
          isLoading={isChecking}
          onPress={onCheck}
        />
      </View>
      <View style={styles.footerAction}>
        <Button
          testID="editor-save-big"
          label={(isValid ? t("map.saveMap") : t("map.saveDraft")).toLocaleUpperCase()}
          variant={isValid ? "primary" : "secondary"}
          isDisabled={!canSave}
          isLoading={isSaving}
          caption={isOnline ? undefined : t("arena.needInternet")}
          onPress={onSave}
        />
      </View>
    </View>
  );
};

export default EditorFooter;
