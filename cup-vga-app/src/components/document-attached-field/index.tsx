import { forwardRef, ForwardedRef, ReactElement, Ref, useState } from 'react';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
  TouchableWithoutFeedback,
  TextStyle,
  ActivityIndicator,
  Image,
  Modal,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { getFontStyle } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { PickedFile } from '../../types';
import { useDocumentPicker } from '../../hooks/useDocumentPicker';
import { formatFileSize } from '../../helpers/utils';
import { toast } from '../../helpers/toast';
import { ICONS } from '../../constants';

interface DocumentAttachmentFieldProps<T extends FieldValues>
  extends TextInputProps {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  required?: boolean;
  showError?: boolean;
  labelStyle?: TextStyle;
  file?: PickedFile | null;
  onFileChange: (file: PickedFile | null) => void;
  uploading?: boolean;
  uploadProgress?: number;
  fileError?: string;
  uploadPlaceholder?: string;
  documentTitle?: string;
  existingUrl?: string;
}

function DocumentAttachmentFieldInner<T extends FieldValues>(
  {
    control,
    name,
    label,
    required,
    showError = true,
    labelStyle,
    file,
    onFileChange,
    uploading = false,
    fileError,
    uploadPlaceholder,
    documentTitle,
    existingUrl,
    ...inputProps
  }: DocumentAttachmentFieldProps<T>,
  ref: ForwardedRef<TextInput>,
) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { pickDocument } = useDocumentPicker();
  const [previewVisible, setPreviewVisible] = useState(false);

  const resolvedUploadPlaceholder =
    uploadPlaceholder ?? t('upload.tapToUploadDocument');

  const IMAGE_EXT = /\.(png|jpe?g|gif|webp|heic|heif|bmp)(\?|#|$)/i;

  // A newly-picked file takes precedence; otherwise fall back to a document
  // that was already uploaded (edit mode).
  const isPickedImage =
    !!file && (/^image\//i.test(file.type) || IMAGE_EXT.test(file.name));

  // Images can be shown in an in-app preview; other documents (PDF, doc) are
  // opened with the OS default viewer.
  const previewUri = file?.uri ?? existingUrl;
  const previewIsImage = file
    ? isPickedImage
    : IMAGE_EXT.test(existingUrl ?? '');
  const showExisting = !file && !!existingUrl;

  const handlePickFile = async () => {
    if (uploading) return;

    const picked = await pickDocument();
    if (picked) onFileChange(picked);
  };

  const handlePreview = async () => {
    if (!previewUri || uploading) return;

    if (previewIsImage) {
      setPreviewVisible(true);
      return;
    }

    try {
      await Linking.openURL(previewUri);
    } catch {
      toast.error(t('upload.cannotOpenFile'));
    }
  };

  const handleRemove = () => onFileChange(null);

  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { onChange, onBlur, value },
        fieldState: { error },
      }) => {
        const hasError = !!error && showError;
        const showFileError = !!fileError && !hasError;

        return (
          <View>
            {!!label && (
              <Text style={[styles.label, labelStyle]}>
                {label}
                {required && <Text> *</Text>}
              </Text>
            )}

            <View
              style={[
                styles.container,
                (hasError || showFileError) && styles.errorBorder,
              ]}
            >
              <View style={styles.inputRow}>
                <TextInput
                  ref={ref}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholderTextColor={colors.palette.grayMedium}
                  style={styles.input}
                  {...inputProps}
                />
              </View>

              <View style={styles.divider} />

              {file ? (
                <View style={styles.fileRow}>
                  <TouchableOpacity
                    onPress={handlePreview}
                    disabled={uploading}
                    activeOpacity={0.8}
                  >
                    {isPickedImage ? (
                      <Image
                        source={{ uri: file.uri }}
                        style={styles.thumbnail}
                      />
                    ) : (
                      <View style={styles.docIconWrap}>
                        <ICONS.DocumentLinesIcon />
                      </View>
                    )}
                  </TouchableOpacity>
                  <View style={styles.fileInfo}>
                    <Text style={styles.fileName} numberOfLines={1}>
                      {documentTitle ?? file.name}
                    </Text>
                    <View style={styles.fileMetaRow}>
                      <Text style={styles.fileSize}>
                        {formatFileSize(file.size)}
                      </Text>
                      <Text style={styles.fileSeparator}>│</Text>
                      {uploading ? (
                        <View style={styles.uploadingRow}>
                          <ActivityIndicator
                            size="small"
                            color={colors.palette.primary}
                          />
                          <Text style={styles.uploadingText}>
                            {t('upload.uploading')}
                          </Text>
                        </View>
                      ) : (
                        <Text style={styles.uploadedText}>
                          {t('upload.uploaded')}
                        </Text>
                      )}
                    </View>
                  </View>
                  {uploading ? (
                    <View style={styles.actionPlaceholder} />
                  ) : (
                    <View style={styles.fileActions}>
                      <TouchableOpacity
                        onPress={handlePreview}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Text style={styles.previewLink}>
                          {t('upload.preview')}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={handleRemove}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <ICONS.TrashIcon />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ) : showExisting ? (
                <View style={styles.fileRow}>
                  <TouchableOpacity onPress={handlePreview} activeOpacity={0.8}>
                    {previewIsImage ? (
                      <Image
                        source={{ uri: existingUrl }}
                        style={styles.thumbnail}
                      />
                    ) : (
                      <View style={styles.docIconWrap}>
                        <ICONS.DocumentLinesIcon />
                      </View>
                    )}
                  </TouchableOpacity>
                  <View style={styles.fileInfo}>
                    <Text style={styles.fileName} numberOfLines={1}>
                      {documentTitle ?? t('upload.uploaded')}
                    </Text>
                    <View style={styles.fileMetaRow}>
                      <Text style={styles.uploadedText}>
                        {t('upload.uploaded')}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.fileActions}>
                    <TouchableOpacity
                      onPress={handlePreview}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={styles.previewLink}>
                        {t('upload.preview')}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handlePickFile}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={styles.previewLink}>
                        {t('upload.replace')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handlePickFile}
                  disabled={uploading}
                  style={styles.uploadTrigger}
                >
                  <ICONS.DocumentLinesIcon />
                  <Text style={styles.uploadTriggerText}>
                    {resolvedUploadPlaceholder}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {hasError && <Text style={styles.errorText}>{error?.message}</Text>}
            {showFileError && <Text style={styles.errorText}>{fileError}</Text>}

            {previewIsImage && !!previewUri && (
              <Modal
                visible={previewVisible}
                transparent
                animationType="fade"
                statusBarTranslucent
                onRequestClose={() => setPreviewVisible(false)}
              >
                <TouchableWithoutFeedback
                  onPress={() => setPreviewVisible(false)}
                >
                  <View style={styles.previewOverlay}>
                    <Image
                      source={{ uri: previewUri }}
                      style={styles.previewImage}
                      resizeMode="contain"
                    />
                    <TouchableOpacity
                      style={[styles.previewClose, { top: insets.top + 12 }]}
                      onPress={() => setPreviewVisible(false)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <View style={styles.previewCloseCircle}>
                        <ICONS.BlackCrossIcon />
                      </View>
                    </TouchableOpacity>
                  </View>
                </TouchableWithoutFeedback>
              </Modal>
            )}
          </View>
        );
      }}
    />
  );
}

const DocumentAttachmentField = forwardRef(DocumentAttachmentFieldInner) as <
  T extends FieldValues,
>(
  props: DocumentAttachmentFieldProps<T> & { ref?: Ref<TextInput> },
) => ReactElement;

const styles = StyleSheet.create({
  label: {
    marginBottom: 5,
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
  },
  container: {
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    borderRadius: 18,
    backgroundColor: colors.palette.halfWhite,
    overflow: 'hidden',
  },
  errorBorder: {
    borderColor: colors.error,
  },
  inputRow: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  input: {
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
    padding: 0,
  },
  divider: {
    height: 1,
    backgroundColor: colors.lightBorderColor,
    marginHorizontal: 16,
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  thumbnail: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.palette.halfWhite,
  },
  docIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.palette.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileInfo: {
    flex: 1,
    gap: 2,
  },
  fileName: {
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  fileMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fileSize: {
    fontSize: 12,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
  },
  fileSeparator: {
    fontSize: 12,
    color: colors.palette.grayMedium,
  },
  uploadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  uploadingText: {
    fontSize: 12,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
  },
  uploadedText: {
    fontSize: 12,
    color: colors.palette.primary,
    ...getFontStyle('Medium'),
  },
  actionPlaceholder: {
    width: 22,
    height: 22,
  },
  fileActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  previewLink: {
    fontSize: 13,
    color: colors.palette.primary,
    ...getFontStyle('SemiBold'),
  },
  previewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewClose: {
    position: 'absolute',
    right: 20,
  },
  previewCloseCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.palette.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  uploadTriggerText: {
    fontSize: 14,
    color: colors.palette.primary,
    ...getFontStyle('Medium'),
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    marginTop: 6,
    ...getFontStyle('MediumItalic'),
    fontStyle: 'italic',
  },
});

export default DocumentAttachmentField;
