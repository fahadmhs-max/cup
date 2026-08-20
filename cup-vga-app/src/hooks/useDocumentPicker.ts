import { useCallback } from 'react';
import { Keyboard } from 'react-native';
import { toast } from '../helpers/toast';
import {
  pick,
  types,
  isErrorWithCode,
  errorCodes,
} from '@react-native-documents/picker';
import { PickedFile } from '../types';

export const useDocumentPicker = () => {
  const pickDocument = useCallback(async (): Promise<PickedFile | null> => {
    Keyboard.dismiss();

    try {
      const [result] = await pick({
        type: [types.pdf, types.images, types.doc, types.docx],
        allowMultiSelection: false,
      });

      if (!result) return null;

      return {
        uri: result.uri,
        name: result.name ?? 'document',
        size: result.size ?? 0,
        type: result.type ?? 'application/octet-stream',
      };
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        return null;
      }

      console.error('Document pick error:', err);
      toast.error('Could not pick document. Please try again.', 'Error');
      return null;
    }
  }, []);

  return { pickDocument };
};
