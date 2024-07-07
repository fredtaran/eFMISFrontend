<script>
export default {
    name: "Loader",
    props: ["visible"]
};
</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]">
        <img src="@/assets/images/loader.gif" alt="loader" class="absolute z-[500]">
    </div>
</template>