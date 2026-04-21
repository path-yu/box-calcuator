'use client';

import { useFieldArray, useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Trash2, Plus } from 'lucide-react';
import { Attachment } from '@/lib/calculations';
import { useLanguage } from '@/components/language-context';

export function AttachmentTable() {
  const { t } = useLanguage();
  const { control, watch } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'attachments',
  });

  const attachments = watch('attachments') as Attachment[];

  const handleAddAttachment = () => {
    append({
      id: Date.now().toString(),
      name: `${t('attachments.addAttachment')} ${fields.length + 1}`,
      protrusionX: 0.05,
      protrusionY: 0.05,
      protrusionZ: 0.05,
      weight: 5,
    });
  };

  const totalAttachmentWeight = attachments.reduce((sum, att) => sum + (att.weight || 0), 0);

  return (
    <Card className="border-l-4 border-l-green-500">
      <CardHeader>
        <CardTitle className="text-lg">{t('attachments.title')}</CardTitle>
        <CardDescription>{t('attachments.subtitle')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {fields.length === 0 ? (
            <p className="text-sm text-gray-500 py-4 text-center">No attachments added yet</p>
          ) : (
            fields.map((field, index) => (
              <div key={field.id} className="p-3 bg-gray-50 rounded-lg border space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1">
                    <Label className="text-xs font-semibold text-gray-700">{t('attachments.name')}</Label>
                    <Input
                      placeholder="e.g., Cooling Fan, Antenna"
                      defaultValue={field.name}
                      onChange={(e) => {
                        attachments[index].name = e.target.value;
                      }}
                      className="text-sm mt-1"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                    className="mt-6 text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <Label className="text-xs font-semibold text-gray-700">{t('attachments.protrusionX')}</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.1"
                      defaultValue={field.protrusionX}
                      onChange={(e) => {
                        attachments[index].protrusionX = parseFloat(e.target.value) || 0;
                      }}
                      className="text-sm mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-gray-700">{t('attachments.protrusionY')}</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.1"
                      defaultValue={field.protrusionY}
                      onChange={(e) => {
                        attachments[index].protrusionY = parseFloat(e.target.value) || 0;
                      }}
                      className="text-sm mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-gray-700">{t('attachments.protrusionZ')}</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.1"
                      defaultValue={field.protrusionZ}
                      onChange={(e) => {
                        attachments[index].protrusionZ = parseFloat(e.target.value) || 0;
                      }}
                      className="text-sm mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-gray-700">{t('attachments.weight')}</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="5"
                    defaultValue={field.weight}
                    onChange={(e) => {
                      attachments[index].weight = parseFloat(e.target.value) || 0;
                    }}
                    className="text-sm mt-1"
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <Button
          type="button"
          onClick={handleAddAttachment}
          variant="outline"
          className="w-full"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t('attachments.addAttachment')}
        </Button>

        {attachments.length > 0 && (
          <div className="pt-2 border-t text-xs text-gray-600">
            <p>
              <span className="font-semibold">Total Attachment Weight:</span> {totalAttachmentWeight.toFixed(1)} kg
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
