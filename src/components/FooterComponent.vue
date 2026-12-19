<template>
<footer id="footer" class="footer">

<div class="container">

  <div class="container mt-4">
    <div class="copyright">
      &copy; Copyright <strong><span>UNIR TFG - Frameworks frontend JavaScript: Análisis y estudio
          práctico</span></strong>. Todos los derechos reservados
    </div>
    <div class="footer-meta">
      <div class="credits">
        <!-- All the links in the footer should remain intact. -->
        <!-- You can delete the links only if you purchased the pro version. -->
        <!-- Licensing information: https://bootstrapmade.com/license/ -->
        <!-- Purchase the pro version with working PHP/AJAX contact form: https://bootstrapmade.com/logis-bootstrap-logistics-website-template/ -->
        Designed by <a href="https://bootstrapmade.com/">BootstrapMade</a>
      </div>
      <p class="app-version">Versión v{{ appVersion }}</p>
    </div>
  </div>
</div>

</footer><!-- End Footer -->


</template>

<script lang="ts">

export default {
    name: "FooterComponent",
    data() {
        return {
            appVersion: __APP_VERSION__,
        }
    },
    methods: {
    }
}
</script>