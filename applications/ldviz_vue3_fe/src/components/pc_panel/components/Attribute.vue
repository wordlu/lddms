<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import SelectAverage from './attribute/SelectAverage.vue'
import SelectData from './attribute/SelectData.vue'
import TableResult from './attribute/TableResult.vue'

const { t } = useI18n()
</script>
<template>
  <div>
    <!-- 基础信息 -->
    <SelectAverage />
    <SelectData />
    <TableResult />
  </div>
</template>
