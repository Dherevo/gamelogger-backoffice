<template>
    <div id="login-page">
        <div class="login-card">

            <img class="login-logo" src="/images/logo.svg" alt="Gamelogger" />
            <h1 class="login-title">{{ $t('login.title') }}</h1>
            <p class="login-subtitle">{{ $t('login.subtitle') }}</p>

            <div v-if="warning" class="login-warning" v-safe-html="warning"></div>

            <FormInput type="text" :label="$t('generic.email')" v-model="username"
                :pass="{ autocomplete: 'username' }" />
            <FormInput type="password" :label="$t('generic.password')" v-model="password"
                @pressEnter="submit" :pass="{ autocomplete: 'current-password' }" />

            <div v-if="errorMsg" class="login-error">{{ errorMsg }}</div>

            <Btn class="login-submit" fill :loading="loading" @click="submit">
                {{ $t('login.submit') }}
            </Btn>

            <Link href="/reset-password" class="login-forgot">{{ $t('login.forgot_password') }}</Link>

        </div>
    </div>
</template>

<script lang="ts" src="./login.ts"></script>
<style lang="scss" src="./login.scss"></style>
