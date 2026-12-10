import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import { nextTick } from 'vue';
import SliderComponent from '@/components/SliderComponent.vue';

// Mock the router
const mockPush = vi.fn();

// Mock the useRouter composable
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockPush,
    currentRoute: { value: { path: '/' } }
  }),
  useRoute: () => ({
    path: '/'
  })
}));

describe('SliderComponent', () => {
  let wrapper;
  
  const createWrapper = () => {
    return mount(SliderComponent, {
      global: {
        plugins: [
          createTestingPinia({
            createSpy: vi.fn,
          })
        ]
      },
    });
  };
  
  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks();
    wrapper = createWrapper();
  });

  it('renders the component with correct title and description', () => {
    expect(wrapper.find('h1').text()).toBe('Encuentra tu curso');
    expect(wrapper.find('p').text()).toContain('Compara valoraciones, precios y contenidos');
  });

  it('has a search input and button', () => {
    const input = wrapper.find('input[type="search"]');
    const button = wrapper.find('button[type="submit"]');
    
    expect(input.exists()).toBe(true);
    expect(button.exists()).toBe(true);
    expect(button.text()).toBe('Buscar');
  });

  it('updates search data when typing in the input', async () => {
    const input = wrapper.find('input[type="search"]');
    await input.setValue('Angular');
    await nextTick();
    
    // In Vue 3 with Composition API, we need to access the component instance differently
    expect(wrapper.vm.search).toBe('Angular');
  });

  it('navigates to search URL when form is submitted with search term', async () => {
    const input = wrapper.find('input[type="search"]');
    const form = wrapper.find('form');
    
    // Set the input value directly in the input element
    await input.setValue('Vue.js');
    
    // Trigger the form submission
    await form.trigger('submit');
    
    // Check if the router push was called with the correct URL
    expect(mockPush).toHaveBeenCalledWith('/buscar/Vue.js');
  });

  it('no navega con busqueda vacia o en espacios (F6: /buscar/ rompia la ruta)', async () => {
    const input = wrapper.find('input[type="search"]');
    await input.setValue('');
    await wrapper.find('form').trigger('submit');
    await input.setValue('   ');
    await wrapper.find('form').trigger('submit');
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('codifica la consulta en la URL (F6)', async () => {
    const input = wrapper.find('input[type="search"]');
    await input.setValue('c++ & moldaje');
    await wrapper.find('form').trigger('submit');
    expect(mockPush).toHaveBeenCalledWith('/buscar/c%2B%2B%20%26%20moldaje');
  });
});
