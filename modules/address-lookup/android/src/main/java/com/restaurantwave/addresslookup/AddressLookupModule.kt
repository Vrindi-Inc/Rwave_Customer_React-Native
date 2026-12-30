package com.restaurantwave.addresslookup

import android.content.Context
import android.location.Address
import android.location.Geocoder
import android.os.Build
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.Locale

/**
 * Finds the latitude and longitude of a typed address with Android's own free lookup.
 * Android needs no location permission for this. expo-location asks for it anyway,
 * so the app does not use expo-location for typed addresses on Android.
 */
class AddressLookupModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("AddressLookup")

    /** Gives { latitude, longitude }, or null when Android does not know the address. */
    AsyncFunction("find") { text: String, promise: Promise ->
      if (!Geocoder.isPresent()) {
        promise.reject(LookupException("This phone has no address lookup."))
        return@AsyncFunction
      }
      val geocoder = Geocoder(context, Locale.US)

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        geocoder.getFromLocationName(text, 1, object : Geocoder.GeocodeListener {
          override fun onGeocode(addresses: MutableList<Address>) = promise.resolve(toPoint(addresses))

          override fun onError(message: String?) =
            promise.reject(LookupException(message ?: "The address lookup failed."))
        })
      } else {
        // Expo runs this function in the background, so waiting here does not stop the screens.
        try {
          @Suppress("DEPRECATION") // The only way before Android 13.
          promise.resolve(toPoint(geocoder.getFromLocationName(text, 1).orEmpty()))
        } catch (error: Exception) {
          promise.reject(LookupException(error.message ?: "The address lookup failed."))
        }
      }
    }
  }

  private fun toPoint(addresses: List<Address>): Map<String, Double>? {
    val found = addresses.firstOrNull { it.hasLatitude() && it.hasLongitude() } ?: return null
    return mapOf("latitude" to found.latitude, "longitude" to found.longitude)
  }
}

private class LookupException(message: String) : CodedException(message)
